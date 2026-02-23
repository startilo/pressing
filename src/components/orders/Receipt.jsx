import React from 'react';
import { usePressing } from '../../context/PressingContext';

const Receipt = ({ order }) => {
    const { settings } = usePressing();

    if (!order) return null;

    return (
        <div className="receipt-container print-only">
            <div className="receipt-header">
                <h2>{settings.name}</h2>
                <p>{settings.address}</p>
                <p>Tel: {settings.phone}</p>
            </div>

            <div className="receipt-divider">-----------------------------</div>

            <div className="receipt-info">
                <p><strong>Reçu N°:</strong> {order.id}</p>
                <p><strong>Date:</strong> {new Date(order.created_at).toLocaleString('fr-FR')}</p>
                <p><strong>Client:</strong> {order.client_name}</p>
                <p><strong>Tel:</strong> {order.client_phone}</p>
            </div>

            <div className="receipt-divider">-----------------------------</div>

            <table className="receipt-table">
                <thead>
                    <tr>
                        <th align="left">Art.</th>
                        <th align="center">Qté</th>
                        <th align="right">Prix</th>
                    </tr>
                </thead>
                <tbody>
                    {order.items.map((item, idx) => (
                        <tr key={idx}>
                            <td>
                                <div className="item-name">{item.type}</div>
                                <div className="item-service">{item.service}</div>
                            </td>
                            <td align="center">{item.qty}</td>
                            <td align="right">{(item.price * item.qty).toLocaleString()}</td>
                        </tr>
                    ))}
                </tbody>
            </table>

            <div className="receipt-divider">-----------------------------</div>

            <div className="receipt-totals">
                <div className="total-line">
                    <span>TOTAL:</span>
                    <strong>{order.total.toLocaleString()} {settings.currency}</strong>
                </div>
                <div className="total-line">
                    <span>Avance:</span>
                    <span>{order.advance.toLocaleString()} {settings.currency}</span>
                </div>
                <div className="total-line">
                    <span>Reste:</span>
                    <strong>{order.remaining.toLocaleString()} {settings.currency}</strong>
                </div>
            </div>

            <div className="receipt-divider">-----------------------------</div>

            <div className="receipt-footer">
                <p><strong>Date de retrait:</strong> {new Date(order.due_date).toLocaleDateString('fr-FR')}</p>
                <br />
                <p>{settings.receipt_footer}</p>
                <p>Merci pour votre confiance !</p>
            </div>

            {settings.qr_code_enabled && (
                <div className="receipt-qr">
                    <div className="qr-box">QR CODE</div>
                    <p>{order.id}</p>
                </div>
            )}

        </div>
    );
};

export default Receipt;
