const express = require('express');
const nodemailer = require('nodemailer');
const cors = require('cors');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = 3001;

// Konfiguracja multer dla plików
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = './uploads';
    if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir);
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + '-' + file.originalname);
  }
});
const upload = multer({ storage, limits: { fileSize: 100 * 1024 * 1024 } });

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Konfiguracja maila
const transporter = nodemailer.createTransport({
  host: 'smtp.gmail.com',
  port: 587,
  secure: false,
  auth: {
    user: 'seowroclawpl@gmail.com',
    pass: 'samlbvknpgoovxrq'
  }
});

// Endpoint: Pierwsza wizyta
app.post('/api/pierwsza-wizyta', upload.single('dokumentacja'), async (req, res) => {
  try {
    const data = req.body;
    const file = req.file;
    
    const htmlContent = `
      <h2>Nowe zgłoszenie - Pierwsza wizyta</h2>
      <h3>Dane pacjenta:</h3>
      <table border="1" cellpadding="10" style="border-collapse: collapse;">
        <tr><td><strong>Imię i nazwisko:</strong></td><td>${data.imie_nazwisko || '-'}</td></tr>
        <tr><td><strong>Telefon:</strong></td><td>${data.telefon || '-'}</td></tr>
        <tr><td><strong>Email:</strong></td><td>${data.email || '-'}</td></tr>
        <tr><td><strong>Adres:</strong></td><td>${data.adres_ulica || ''} ${data.adres_miasto || ''} ${data.adres_kod || ''}</td></tr>
        <tr><td><strong>PESEL:</strong></td><td>${data.pesel || '-'}</td></tr>
        <tr><td><strong>Status leczenia:</strong></td><td>${data.status_leczenia || '-'}</td></tr>
        <tr><td><strong>Powód zgłoszenia:</strong></td><td>${data.powod_zgloszenia || '-'}</td></tr>
        <tr><td><strong>Choroby przewlekłe:</strong></td><td>${data.choroby_przewlekle || '-'}</td></tr>
        <tr><td><strong>Leki na stałe:</strong></td><td>${data.leki_na_stale || '-'}</td></tr>
      </table>
      
      <h3>Informacje o wizycie:</h3>
      <table border="1" cellpadding="10" style="border-collapse: collapse;">
        <tr><td><strong>Preferowana data:</strong></td><td>${data.preferowana_data || '-'}</td></tr>
        <tr><td><strong>Przedział godzinowy:</strong></td><td>${data.przedzial_godzinowy || '-'}</td></tr>
      </table>
      
      <h3>Zgody:</h3>
      <ul>
        <li>Zgoda RODO: ${data.zgoda_rodo ? '✅ TAK' : '❌ NIE'}</li>
        <li>Oświadczenie o zdrowiu: ${data.oswiadczenie_zdrowie ? '✅ TAK' : '❌ NIE'}</li>
        <li>Oświadczenie o lekach: ${data.oswiadczenie_leki ? '✅ TAK' : '❌ NIE'}</li>
        <li>Zgoda na przetwarzanie danych: ${data.zgoda_dane ? '✅ TAK' : '❌ NIE'}</li>
      </ul>
      
      <p><em>Wysłano: ${new Date().toLocaleString('pl-PL')}</em></p>
    `;

    const mailOptions = {
      from: 'seowroclawpl@gmail.com',
      to: 'cannatherapypl@gmail.com',
      subject: `[Pierwsza wizyta] ${data.imie_nazwisko || 'Nowe zgłoszenie'}`,
      html: htmlContent,
      attachments: file ? [{ filename: file.originalname, path: file.path }] : []
    };

    await transporter.sendMail(mailOptions);
    
    if (file && fs.existsSync(file.path)) {
      fs.unlinkSync(file.path);
    }

    res.json({ success: true, message: 'Dziękujemy! Twoje zgłoszenie zostało wysłane.' });
    
  } catch (error) {
    console.error('Błąd:', error);
    res.status(500).json({ success: false, message: 'Wystąpił błąd. Spróbuj ponownie.' });
  }
});

// Endpoint: Wizyta kontrolna
app.post('/api/wizyta-kontrolna', async (req, res) => {
  try {
    const data = req.body;
    
    const htmlContent = `
      <h2>Nowe zgłoszenie - Wizyta kontrolna</h2>
      <table border="1" cellpadding="10" style="border-collapse: collapse;">
        <tr><td><strong>Imię i nazwisko:</strong></td><td>${data.imie_nazwisko || '-'}</td></tr>
        <tr><td><strong>Email:</strong></td><td>${data.email || '-'}</td></tr>
        <tr><td><strong>Telefon:</strong></td><td>${data.telefon || '-'}</td></tr>
        <tr><td><strong>Komentarz:</strong></td><td>${data.komentarz || '-'}</td></tr>
        <tr><td><strong>Preferowana data:</strong></td><td>${data.preferowana_data || '-'}</td></tr>
        <tr><td><strong>Przedział godzinowy:</strong></td><td>${Array.isArray(data.przedzial_godzinowy) ? data.przedzial_godzinowy.join(', ') : data.przedzial_godzinowy || '-'}</td></tr>
      </table>
      
      <p>Zgoda RODO: ${data.zgoda_rodo ? '✅ TAK' : '❌ NIE'}</p>
      <p><em>Wysłano: ${new Date().toLocaleString('pl-PL')}</em></p>
    `;

    const mailOptions = {
      from: 'seowroclawpl@gmail.com',
      to: 'cannatherapypl@gmail.com',
      subject: `[Wizyta kontrolna] ${data.imie_nazwisko || 'Nowe zgłoszenie'}`,
      html: htmlContent
    };

    await transporter.sendMail(mailOptions);
    res.json({ success: true, message: 'Dziękujemy! Twoje zgłoszenie zostało wysłane.' });
    
  } catch (error) {
    console.error('Błąd:', error);
    res.status(500).json({ success: false, message: 'Wystąpił błąd. Spróbuj ponownie.' });
  }
});

// Test endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', time: new Date().toISOString() });
});

app.listen(PORT, () => {
  console.log(`🚀 Backend działa na http://localhost:${PORT}`);
  console.log(`📧 Formularze będą wysyłane na: cannatherapypl@gmail.com`);
});