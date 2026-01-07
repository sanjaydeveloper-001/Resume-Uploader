import express from 'express'
import cors from 'cors'
import { MongoClient, ServerApiVersion } from 'mongodb'
import multer from 'multer'
import 'dotenv/config'

const app = express();
app.use(cors())
app.use(express.json())

const uri = process.env.MONGO_URL;

const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  }
});

let db;

async function connectDB() {
  try {
    await client.connect();
    await client.db("admin").command({ ping: 1 });
    db = client.db('myDatabase');
    console.log('✅ Connected to MongoDB!');
  } catch (error) {
    console.error('❌ MongoDB connection error:', error.message);
    setTimeout(connectDB, 5000); 
  }
}

connectDB();

// Configure multer for file upload
const storage = multer.memoryStorage();
const upload = multer({ 
  storage: storage,
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'application/pdf') {
      cb(null, true);
    } else {
      cb(new Error('Only PDF files are allowed!'), false);
    }
  }
});

// Upload or Replace Resume PDF
app.post('/upload-resume', upload.single('resume'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No PDF file uploaded' });
    }

    const resumeData = {
      filename: req.file.originalname,
      contentType: req.file.mimetype,
      data: req.file.buffer.toString('base64'),
      uploadDate: new Date(),
      size: req.file.size
    };

    const result = await db.collection('resume').updateOne(
      { type: 'current_resume' },
      { $set: resumeData },
      { upsert: true }
    );

    res.json({ 
      message: result.upsertedCount > 0 ? 'Resume uploaded successfully' : 'Resume replaced successfully',
      filename: req.file.originalname,
      size: `${(req.file.size / 1024).toFixed(2)} KB`
    });

  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get Current Resume
app.get('/get-resume', async (req, res) => {
  try {
    const resume = await db.collection('resume').findOne({ type: 'current_resume' });
    
    if (!resume) {
      return res.status(404).json({ error: 'No resume found' });
    }

    const pdfBuffer = Buffer.from(resume.data, 'base64');
    
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `inline; filename="${resume.filename}"`);
    res.send(pdfBuffer);

  } catch (error) {
    console.error('Retrieval error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Download Resume
app.get('/download-resume', async (req, res) => {
  try {
    const resume = await db.collection('resume').findOne({ type: 'current_resume' });
    
    if (!resume) {
      return res.status(404).json({ error: 'No resume found' });
    }

    const pdfBuffer = Buffer.from(resume.data, 'base64');
    
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${resume.filename}"`);
    res.send(pdfBuffer);

  } catch (error) {
    console.error('Download error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get Resume Info
app.get('/resume-info', async (req, res) => {
  try {
    const resume = await db.collection('resume').findOne(
      { type: 'current_resume' },
      { projection: { data: 0 } }
    );
    
    if (!resume) {
      return res.status(404).json({ error: 'No resume found' });
    }

    res.json({
      filename: resume.filename,
      uploadDate: resume.uploadDate,
      size: `${(resume.size / 1024).toFixed(2)} KB`
    });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete Resume
app.delete('/delete-resume', async (req, res) => {
  try {
    const result = await db.collection('resume').deleteOne({ type: 'current_resume' });
    
    if (result.deletedCount === 0) {
      return res.status(404).json({ error: 'No resume found to delete' });
    }

    res.json({ message: 'Resume deleted successfully' });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Health check
app.get('/', (req, res) => {
  res.json({ message: 'Resume API is running!' });
});

const PORT = 3000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});