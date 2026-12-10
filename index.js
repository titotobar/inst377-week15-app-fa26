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

// READ: all machines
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

// READ: the 20 newest saved workouts
app.get('/api/workouts', async (req, res) => {
  console.log('Attempting to get saved workouts');

  const { data, error } = await supabase
    .from('saved_workouts')
    .select()
    .order('created_at', { ascending: false })
    .limit(20);

  if (error) {
    console.log('Error: ', error);
    res.status(500).json({ error: error.message });
  } else {
    res.json(data);
  }
});

// WRITE: save a workout
app.post('/api/workouts', async (req, res) => {
  console.log('Attempting to save a workout');

  const machineId = req.body.machine_id;
  const machineName = req.body.machine_name;
  const sets = Number(req.body.sets);
  const reps = Number(req.body.reps);
  const notes = req.body.notes || null;

  if (!machineName || !(sets >= 1 && sets <= 20) || !(reps >= 1 && reps <= 100)) {
    res.status(400).json({ error: 'machine_name, sets (1-20) and reps (1-100) are required' });
    return;
  }

  const { data, error } = await supabase
    .from('saved_workouts')
    .insert({ machine_id: machineId, machine_name: machineName, sets: sets, reps: reps, notes: notes })
    .select();

  if (error) {
    console.log('Error: ', error);
    res.status(500).json({ error: error.message });
  } else {
    res.status(201).json(data);
  }
});

// EXTERNAL API: get exercise info from wger (https://wger.de)
const WGER_BASE = 'https://wger.de/api/v2';

function stripHtml(text) {
  return String(text || '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
}

app.get('/api/exercise-info', async (req, res) => {
  const term = String(req.query.term || '').trim();
  if (!term) {
    res.status(400).json({ error: 'Add ?term=... to search, for example ?term=squat' });
    return;
  }
  console.log('Attempting to get wger info for ' + term);

  try {
    const url = 'https://wger.de/api/v2/exerciseinfo/?name__search=' + encodeURIComponent(term) + '&limit=20';
    const wgerRes = await fetch(url);
    if (!wgerRes.ok) throw new Error('wger returned ' + wgerRes.status);
    const wgerData = await wgerRes.json();

    // keep only exercises that have an English translation (language id 2)
    const matches = (wgerData.results || [])
      .map((ex) => ({ ex: ex, en: (ex.translations || []).find((t) => t.language === 2) }))
      .filter((m) => m.en && m.en.name);

    if (matches.length === 0) {
      res.status(404).json({ error: 'No wger results found for "' + term + '".' });
      return;
    }

    // prefer an exact name match, otherwise the first result
    const best = matches.find((m) => m.en.name.toLowerCase() === term.toLowerCase()) || matches[0];
    const ex = best.ex;
    const images = ex.images || [];
    const mainImage = images.find((i) => i.is_main) || images[0];

    res.json({
      id: ex.id,
      name: best.en.name,
      category: ex.category ? ex.category.name : null,
      muscles: (ex.muscles || []).map((m) => m.name_en || m.name).filter(Boolean),
      musclesSecondary: (ex.muscles_secondary || []).map((m) => m.name_en || m.name).filter(Boolean),
      equipment: (ex.equipment || []).map((e) => e.name).filter(Boolean),
      description: (best.en.description || '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim(),
      image: mainImage ? mainImage.image : null,
      otherMatches: matches.map((m) => m.en.name).slice(0, 5),
      source: 'wger.de'
    });
  } catch (err) {
    console.log('Error: ', err);
    res.status(502).json({ error: 'Could not load data from the wger API.', detail: err.message });
  }
});

module.exports = app;

if (require.main === module) {
  app.listen(port, () => {
    console.log(`LiftLog running at http://localhost:${port}`);
  });
}
