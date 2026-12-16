async function loadMachines() {
  const res = await fetch('/api/machines');
  const machines = await res.json();

  // if the server sent back an error instead of a list
  if (!Array.isArray(machines)) {
    document.getElementById('machineList').innerHTML = 'Could not load machines.';
    return;
  }

  // remove the old table before drawing a new one
  const oldTable = document.getElementById('machineTable');
  if (oldTable) {
    oldTable.remove();
  }

  const table = document.createElement('table');
  table.id = 'machineTable';

  // header row
  const headerRow = document.createElement('tr');
  const titles = ['Machine', 'Muscle Group', 'Equipment', 'Sets', 'Reps'];
  for (let i = 0; i < titles.length; i++) {
    const th = document.createElement('th');
    th.innerHTML = titles[i];
    headerRow.appendChild(th);
  }
  table.appendChild(headerRow);

  // one row for each machine
  machines.forEach((machine) => {
    const row = document.createElement('tr');
    row.innerHTML =
      '<td>' + machine.name + '</td>' +
      '<td>' + machine.muscle_group + '</td>' +
      '<td>' + machine.equipment + '</td>' +
      '<td>' + machine.sets_recommended + '</td>' +
      '<td>' + machine.reps_min + ' - ' + machine.reps_max + '</td>';

    row.onclick = function () {
      showMachine(machine);
    };

    table.appendChild(row);
  });

  document.getElementById('machineList').appendChild(table);

  // fill the dropdown in the save form
  const select = document.getElementById('machineSelect');
  select.innerHTML = '';
  machines.forEach((machine) => {
    const option = document.createElement('option');
    option.value = machine.id;
    option.innerHTML = machine.name;
    select.appendChild(option);
  });
}

function showMachine(machine) {
  const info = document.getElementById('machineInfo');
  info.innerHTML =
    '<h3>' + machine.name + '</h3>' +
    '<h4>How to use it</h4>' +
    '<p>' + machine.how_to_use + '</p>' +
    '<h4>What your body is doing</h4>' +
    '<p>' + machine.body_steps.replace(/\n/g, '<br>') + '</p>' +
    '<p>Tempo: ' + machine.tempo_seconds + ' seconds per rep</p>';
}

async function loadWorkouts() {
  const res = await fetch('/api/workouts');
  const workouts = await res.json();

  if (!Array.isArray(workouts)) {
    document.getElementById('workoutList').innerHTML = 'Could not load workouts.';
    return;
  }

  // remove the old table before drawing a new one
  const oldTable = document.getElementById('workoutTable');
  if (oldTable) {
    oldTable.remove();
  }

  const table = document.createElement('table');
  table.id = 'workoutTable';

  const headerRow = document.createElement('tr');
  const titles = ['Machine', 'Sets', 'Reps', 'Notes', 'Date'];
  for (let i = 0; i < titles.length; i++) {
    const th = document.createElement('th');
    th.innerHTML = titles[i];
    headerRow.appendChild(th);
  }
  table.appendChild(headerRow);

  workouts.forEach((workout) => {
    const row = document.createElement('tr');
    const date = new Date(workout.created_at).toLocaleDateString();
    const values = [workout.machine_name, workout.sets, workout.reps, workout.notes || '', date];

    for (let i = 0; i < values.length; i++) {
      const td = document.createElement('td');
      td.textContent = values[i];
      row.appendChild(td);
    }

    table.appendChild(row);
  });

  document.getElementById('workoutList').appendChild(table);
}

async function saveWorkout(event) {
  event.preventDefault();

  const select = document.getElementById('machineSelect');
  const message = document.getElementById('saveMessage');

  const workout = {
    machine_id: Number(select.value),
    machine_name: select.options[select.selectedIndex].text,
    sets: Number(document.getElementById('setsInput').value),
    reps: Number(document.getElementById('repsInput').value),
    notes: document.getElementById('notesInput').value
  };

  const res = await fetch('/api/workouts', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(workout)
  });

  const result = await res.json();

  if (res.ok) {
    message.style.color = 'green';
    message.innerHTML = 'Workout saved!';
    document.getElementById('notesInput').value = '';
    loadWorkouts();
  } else {
    message.style.color = 'red';
    message.innerHTML = 'Error: ' + result.error;
  }
}

function startPage() {
  loadMachines();
  loadWorkouts();
  document.getElementById('workoutForm').onsubmit = saveWorkout;
}

window.onload = startPage;
