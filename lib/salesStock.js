import Product from "@/models/Product";
import { productQuantity } from "@/lib/stock";

function toWholeQuantity(value) {
  const quantity = Number(value);

  if (!Number.isFinite(quantity) || quantity <= 0 || !Number.isInteger(quantity)) {
    throw new Error("Sale item quantities must be whole numbers greater than zero");
  }

  return quantity;
}

export function assertValidSaleItems(items) {
  if (!Array.isArray(items) || items.length === 0) {
    throw new Error("A sale needs at least one item");
  }

  items.forEach((item) => {
    if (!item?.productId) {
      throw new Error("Each sale item must select a product");
    }
    toWholeQuantity(item.qty);
  });
}

function totalByProduct(items) {
  const totals = new Map();

  (items || []).forEach((item) => {
    if (!item?.productId) return;
    const productId = String(item.productId);
    const quantity = toWholeQuantity(item.qty);
    totals.set(productId, (totals.get(productId) || 0) + quantity);
  });

  return totals;
}

export async function decreaseStock(items) {
  const totals = totalByProduct(items);
  const applied = [];

  try {
    for (const [productId, quantity] of totals) {
      const product = await Product.findById(productId).select("name quantity");
      const available = product ? productQuantity(product) : 0;

      if (!product) {
        throw new Error("A product in this sale no longer exists");
      }
      if (available < quantity) {
        throw new Error(
          `Insufficient stock for ${product.name}. Available: ${available}`,
        );
      }

      const result = await Product.updateOne(
        { _id: productId, quantity: { $gte: quantity } },
        { $inc: { quantity: -quantity } },
      );

      if (result.modifiedCount !== 1) {
        throw new Error(
          `Insufficient stock for ${product.name}. Available: ${available}`,
        );
      }

      applied.push({ productId, quantity });
    }
  } catch (error) {
    for (const { productId, quantity } of applied.reverse()) {
      await Product.updateOne(
        { _id: productId },
        { $inc: { quantity } },
      );
    }
    throw error;
  }
}

export async function increaseStock(items) {
  const totals = totalByProduct(items);

  for (const [productId, quantity] of totals) {
    await Product.updateOne(
      { _id: productId },
      { $inc: { quantity } },
    );
  }
}

export async function applyStockChanges(previousItems, nextItems) {
  const previous = totalByProduct(previousItems);
  const next = totalByProduct(nextItems);
  const productIds = new Set([...previous.keys(), ...next.keys()]);
  const changes = [];

  productIds.forEach((productId) => {
    const delta = (previous.get(productId) || 0) - (next.get(productId) || 0);
    if (delta !== 0) changes.push({ productId, delta });
  });

  const applied = [];

  try {
    for (const { productId, delta } of changes) {
      const condition = { _id: productId };

      if (delta < 0) {
        const product = await Product.findById(productId).select("name quantity");
        const available = product ? productQuantity(product) : 0;

        if (!product) {
          throw new Error("A product in this sale no longer exists");
        }
        if (available < -delta) {
          throw new Error(
            `Insufficient stock for ${product.name}. Available: ${available}`,
          );
        }

        condition.quantity = { $gte: -delta };
      }

      const result = await Product.updateOne(condition, {
        $inc: { quantity: delta },
      });

      if (result.matchedCount !== 1) {
        throw new Error("A product in this sale no longer exists");
      }

      applied.push({ productId, delta });
    }
  } catch (error) {
    for (const { productId, delta } of applied.reverse()) {
      await Product.updateOne(
        { _id: productId },
        { $inc: { quantity: -delta } },
      );
    }
    throw error;
  }
}
