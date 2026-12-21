LiftLog helps people who are new to the gym figure out how to use the machines. 
Pick a machine and it tells you how to use it, what your body should be doing, and how many sets and reps to try. 
You can also save your workouts and see a chart of how much you've done on each machine. Made by Donald Tobar Diaz for the INST 377 final project. 

Live site: https://inst377-week15-app-fa26-l84c.vercel.app. 

Target browsers: desktop Chrome, Safari, Firefox and Edge. It isn't made for phones. 
Developer Manual: to install, you need Node.js and Git, then run git clone https://github.com/titotobar/inst377-week15-app-fa26.git, go into the folder, and run npm install. 
Make a file called .env in the main folder with two lines, SUPABASE_URL set to your Supabase project url and SUPABASE_KEY set to your publishable key. 
Only use the publishable key, never the secret one. The .env file is in .gitignore so it doesn't get pushed. 
The database has two tables in Supabase: machines (name, muscle_group, equipment, how_to_use, body_steps, sets_recommended, reps_min, reps_max, tempo_seconds, video_url) and saved_workouts (machine_id, machine_name, sets, reps, notes, created_at). 
Add a few rows to machines to start. To run it on your own computer, run npm start and go to http://localhost:3000. 
To run it on Vercel, push the code to your own public GitHub repo, import the repo in Vercel, and add SUPABASE_URL and SUPABASE_KEY under Environment Variables. 
After that every push to the main branch deploys by itself, and if you change an environment variable you have to redeploy. To run the tests, run npm test. 
The tests start the server and check the routes that don't need Supabase or wger: /api/health, /api/exercise-info with no search term, and POST /api/workouts with bad data. 
The API routes are all in index.js, and the front end only talks to these routes, never to Supabase or wger directly. GET /api/health says the server is up and returns status ok. 
GET /api/machines gets every machine from Supabase. GET /api/workouts gets the 20 newest saved workouts from Supabase. POST /api/workouts saves a workout to Supabase, and you send JSON with machine_name, sets, reps and notes, where sets has to be 1 to 20 and reps has to be 1 to 100, and it returns 201 if it saved and 400 if the data is bad. 
GET /api/exercise-info with a term like leg press searches the wger API from the server and sends back the name, muscles, equipment, description and an image, and it returns 400 with no term, 404 if wger finds nothing and 502 if wger is down. 
Known bugs: the wger search goes by name, so Lat Pulldown can match Lat Pulldown Isometric and some machines say equipment is Not listed. 
The how-to text in the database is still placeholder text and there are no video links yet. It only looks right on a desktop screen, not on phones. 
Supabase's free plan pauses a project that isn't used for a while, and then the machines won't load until it's turned back on. The tests don't cover the routes that need Supabase or wger. 
Roadmap: write real instructions and add a YouTube video for each machine, add more machines and a search box, add logins so everyone sees only their own workouts, and make it work on phones.
(Helped debug with AI)
