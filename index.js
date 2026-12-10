const express = require('express');
const bodyParser = require('body-parser');
const supabaseClient = require('@supabase/supabase-js');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config();

const app = express();
const port = process.env.PORT || 3000;

app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, 'public')));

// Initialize Supabase Client
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_KEY;
const supabase = supabaseClient.createClient(supabaseUrl, supabaseKey);

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.get('/api/machines', async (req, res) => {
  console.log('Attempting to get all machines');

  const { data, error } = await supabase.from('machines').select();

  if (error) {
    console.log('Error: ', error);
    res.status(500).json({ error: error.message });
  } else {
    res.json(data);
  }
});

module.exports = app;

if (require.main === module) {
  app.listen(port, () => {
    console.log(`LiftLog running at http://localhost:${port}`);
  });
}
