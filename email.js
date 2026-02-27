const nodemailer = require('nodemailer');

// ตั้งค่า Email transporter (ใช้ Gmail หรือ SMTP อื่น)
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER || 'your-email@gmail.com',
    pass: process.env.EMAIL_PASS || 'your-app-password'
  }
});

/**
 * ส่งอีเมลยืนยันออร์เดอร์
 */
async function sendOrderConfirmationEmail(order) {
  try {
    const itemsList = order.items.map(item => 
      `<li>${item.name} x${item.qty} - ฿${(item.price * item.qty).toLocaleString()}</li>`
    ).join('');

    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #c8a96e;">ยืนยันการสั่งซื้อสำเร็จ!</h2>
        <p>สวัสดี <strong>${order.customerName}</strong>,</p>
        <p>ขอบคุณที่สั่งซื้อสินค้าจากเรา</p>
        
        <div style="background: #f2ede6; padding: 20px; border-radius: 5px; margin: 20px 0;">
          <h3>รายละเอียดออร์เดอร์</h3>
          <p><strong>หมายเลขออร์เดอร์:</strong> ${order.id}</p>
          <p><strong>วันที่:</strong> ${new Date(order.createdAt).toLocaleString('th-TH')}</p>
          
          <h4>รายการสินค้า:</h4>
          <ul style="list-style: none; padding: 0;">
            ${itemsList}
          </ul>
          
          <hr style="border: none; border-top: 1px solid #e0dbd3;">
          <p><strong>ค่าจัดส่ง:</strong> ฿${order.shippingFee.toLocaleString()}</p>
          <p style="font-size: 18px;"><strong>ยอดรวมทั้งสิ้น: ฿${(order.totalPrice + order.shippingFee).toLocaleString()}</strong></p>
        </div>

        <div style="background: #fafaf8; padding: 20px; border-radius: 5px; margin: 20px 0;">
          <h3>ที่อยู่จัดส่ง</h3>
          <p>${order.address}</p>
          <p>เบอร์โทรศัพท์: ${order.phone}</p>
        </div>

        <p>เราจะติดต่อกลับไปยังเบอร์โทรศัพท์ของท่านเพื่อยืนยันการจัดส่งภายใน 24 ชั่วโมง</p>
        
        <p style="color: #888; font-size: 12px; margin-top: 30px;">
          ถ้าท่านมีคำถามใด ๆ โปรดติดต่อเรา:<br>
          LINE: @modo | IG: @modostore | Facebook: MODO Store
        </p>
      </div>
    `;

    await transporter.sendMail({
      from: process.env.EMAIL_USER || 'noreply@modostore.com',
      to: order.customerEmail,
      subject: `ยืนยันการสั่งซื้อ #${order.id}`,
      html: html
    });

    console.log(`Email sent to ${order.customerEmail}`);
    return { success: true };
  } catch (error) {
    console.error('Error sending email:', error);
    return { error: error.message };
  }
}

/**
 * ส่งอีเมลแจ้งสถานะการชำระเงิน
 */
async function sendPaymentStatusEmail(order, status) {
  try {
    const statusMessage = status === 'confirmed' ? 
      'เราได้รับชำระเงินแล้ว ขอบคุณค่ะ' :
      'สถานะการชำระเงินได้ถูกอัปเดต';

    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #c8a96e;">อัปเดตสถานะการชำระเงิน</h2>
        <p>สวัสดี <strong>${order.customerName}</strong>,</p>
        <p>${statusMessage}</p>
        
        <div style="background: #f2ede6; padding: 20px; border-radius: 5px; margin: 20px 0;">
          <p><strong>หมายเลขออร์เดอร์:</strong> ${order.id}</p>
          <p><strong>สถานะ:</strong> <span style="color: #c8a96e; font-weight: bold;">${status === 'confirmed' ? 'ชำระเงินแล้ว' : status}</span></p>
          <p><strong>ยอดรวม:</strong> ฿${(order.totalPrice + order.shippingFee).toLocaleString()}</p>
        </div>

        <p>เราจะจัดส่งสินค้าให้ท่านเร็วที่สุด</p>
      </div>
    `;

    await transporter.sendMail({
      from: process.env.EMAIL_USER || 'noreply@modostore.com',
      to: order.customerEmail,
      subject: `อัปเดตการชำระเงิน #${order.id}`,
      html: html
    });

    return { success: true };
  } catch (error) {
    console.error('Error sending email:', error);
    return { error: error.message };
  }
}

/**
 * ส่งอีเมลอีกครั้งให้ admin
 */
async function sendAdminNotificationEmail(order) {
  try {
    const adminEmail = process.env.ADMIN_EMAIL || 'admin@modostore.com';

    const html = `
      <div style="font-family: Arial, sans-serif;">
        <h2>📦 มีออร์เดอร์ใหม่!</h2>
        <p><strong>ชื่อลูกค้า:</strong> ${order.customerName}</p>
        <p><strong>เบอร์โทร:</strong> ${order.phone}</p>
        <p><strong>ที่อยู่:</strong> ${order.address}</p>
        <p><strong>ยอดรวม:</strong> ฿${(order.totalPrice + order.shippingFee).toLocaleString()}</p>
        <p><strong>หมายเลข Order:</strong> ${order.id}</p>
      </div>
    `;

    await transporter.sendMail({
      from: process.env.EMAIL_USER || 'noreply@modostore.com',
      to: adminEmail,
      subject: `[NEW ORDER] ${order.customerName}`,
      html: html
    });

    return { success: true };
  } catch (error) {
    console.error('Error sending admin email:', error);
    return { error: error.message };
  }
}

module.exports = {
  sendOrderConfirmationEmail,
  sendPaymentStatusEmail,
  sendAdminNotificationEmail
};
