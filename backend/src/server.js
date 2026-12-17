const express = require('express');
const cors = require('cors');
const path = require('path');
const eventRoutes = require('./routes/eventRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// API REST Routes
app.use('/api', eventRoutes);

// Optionnel : servir aussi le frontend statique si accédé via http://localhost:5000
app.use(express.static(path.join(__dirname, '..', '..', 'frontend')));

app.listen(PORT, () => {
  console.log('\x1b[32m%s\x1b[0m', '=====================================================');
  console.log('\x1b[32m%s\x1b[0m', '  >_ CYBERNEST 0x01 — SECURINETS ENIT API SERVER');
  console.log('\x1b[32m%s\x1b[0m', `  >_ Backend actif sur : http://localhost:${PORT}/api`);
  console.log('\x1b[35m%s\x1b[0m', `  >_ Aperçu Web complet : http://localhost:${PORT}`);
  console.log('\x1b[32m%s\x1b[0m', '=====================================================');
});
