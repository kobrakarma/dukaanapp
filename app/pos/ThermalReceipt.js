import { money } from "../components/ui";

function formatDate(value) {
  const date = value ? new Date(value) : new Date();
  return Number.isNaN(date.getTime()) ? "" : date.toLocaleString();
}

export default function ThermalReceipt({ receipt }) {
  return (
    <div className="pos-receipt print-only">
      <div className="receipt-center">
        <p className="receipt-logo">DUKAAN</p>
        <p className="receipt-muted">Shop management</p>
      </div>

      <div className="receipt-line" />

      <div className="receipt-row">
        <span>Sale</span>
        <span>{receipt.saleNo}</span>
      </div>
      <div className="receipt-row">
        <span>Date</span>
        <span>{formatDate(receipt.createdAt)}</span>
      </div>
      <div className="receipt-row">
        <span>Customer</span>
        <span>{receipt.customer}</span>
      </div>

      <div className="receipt-line" />

      <table>
        <thead>
          <tr>
            <th>Item</th>
            <th className="receipt-qty">Qty</th>
            <th>Amount</th>
          </tr>
        </thead>
        <tbody>
          {receipt.items.map((item, index) => (
            <tr key={`${item.productId}-${index}`}>
              <td>{item.name}</td>
              <td className="receipt-qty">{item.qty}</td>
              <td>{money(item.qty * item.price)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="receipt-line" />

      <div className="receipt-row receipt-total">
        <span>TOTAL</span>
        <span>{money(receipt.total)}</span>
      </div>
      <div className="receipt-row">
        <span>Amount paid</span>
        <span>{money(receipt.amount)}</span>
      </div>
      <div className="receipt-row">
        <span>Change</span>
        <span>{money(receipt.change)}</span>
      </div>

      <div className="receipt-line" />

      <p className="receipt-center receipt-thanks">Thank you for shopping with us</p>
    </div>
  );
}
