import express from 'express';
import { generateProjectDocumentation } from '../utils/documentationGenerator.js';

const router = express.Router();

router.get('/documentation', async (req, res) => {
  try {
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename=project_documentation.pdf');
    
    await generateProjectDocumentation();
    res.sendFile('project_documentation.pdf', { root: '.' });
  } catch (error) {
    console.error('Documentation Error:', error);
    res.status(500).json({ error: 'Failed to generate documentation' });
  }
});

export default router;