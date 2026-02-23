/**
 * Formats an order for a WhatsApp message.
 * @param {Object} order - The order object.
 * @param {Object} settings - The pressing settings.
 * @returns {string} - The encoded WhatsApp URL.
 */
export const formatWhatsAppMessage = (order, settings) => {
    const itemsList = order.items
        .map(item => `- ${item.type} (${item.service}): ${item.qty} x ${item.price} = ${item.qty * item.price} ${settings.currency}`)
        .join('\n');

    const message = `*${settings.name}* 👕
---------------------------
*Reçu N°:* ${order.id}
*Client:* ${order.client_name}
*Date:* ${new Date(order.created_at).toLocaleDateString('fr-FR')}
---------------------------
*Articles:*
${itemsList}
---------------------------
*TOTAL:* ${order.total.toLocaleString()} ${settings.currency}
*Avance:* ${order.advance.toLocaleString()} ${settings.currency}
*Reste à payer:* *${order.remaining.toLocaleString()} ${settings.currency}*
---------------------------
*Retrait prévu:* ${new Date(order.due_date).toLocaleDateString('fr-FR')}
---------------------------
${settings.receipt_footer || 'Merci pour votre confiance !'}`;

    const encodedMessage = encodeURIComponent(message);
    const phone = order.client_phone.replace(/\s+/g, '').replace('+', '');

    return `https://wa.me/${phone}?text=${encodedMessage}`;
};
