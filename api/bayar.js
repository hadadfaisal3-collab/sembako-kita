const crypto = require('crypto');

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  try {
    const { amount, orderId, customerName, email, phoneNumber, items } = req.body;

    const merchantCode = process.env.DUITKU_MERCHANT_CODE;
    const apiKey = process.env.DUITKU_API_KEY;
    const timestamp = Math.round(Date.now());

    const signature = crypto
      .createHash('sha256')
      .update(merchantCode + timestamp + apiKey)
      .digest('hex');

    const payload = {
      paymentAmount: parseInt(amount),
      merchantOrderId: orderId,
      productDetails: 'Belanja Sembako Kita',
      email: email || 'pembeli@sembakokita.com',
      phoneNumber: phoneNumber || '081234567890',
      customerVaName: customerName || 'Pelanggan Sembako Kita',
      itemDetails: items,
      callbackUrl: 'https://vercel.app',
      returnUrl: 'https://vercel.app',
      expiryPeriod: 60
    };

    const response = await fetch('https://duitku.com', {
      method: 'POST',
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json',
        'x-duitku-signature': signature,
        'x-duitku-timestamp': timestamp.toString(),
        'x-duitku-merchantcode': merchantCode
      },
      body: JSON.stringify(payload)
    });

    const data = await response.json();

    if (response.ok && data.reference) {
      return res.status(200).json({ reference: data.reference });
    } else {
      return res.status(400).json({ message: data.Message || 'Gagal membuat transaksi Duitku', detail: data });
    }
  } catch (error) {
    return res.status(500).json({ message: 'Terjadi kesalahan pada server', error: error.message });
  }
}
