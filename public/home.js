async function loadSlides() {
  const res = await fetch('/api/machines');
  const machines = await res.json();

  if (!Array.isArray(machines)) {
    document.getElementById('slideWrapper').innerHTML = 'Could not load machines.';
    return;
  }

  const wrapper = document.getElementById('slideWrapper');

  // one slide for each machine
  machines.forEach((machine) => {
    const slide = document.createElement('div');
    slide.className = 'swiper-slide';
    slide.innerHTML =
      '<h3>' + machine.name + '</h3>' +
      '<p>Muscle group: ' + machine.muscle_group + '</p>' +
      '<p>' + machine.sets_recommended + ' sets of ' + machine.reps_min + ' - ' + machine.reps_max + ' reps</p>' +
      '<a href="machines.html">See how to use it</a>';
    wrapper.appendChild(slide);
  });

  // start the carousel after the slides are on the page
  const swiper = new Swiper('.swiper', {
    loop: true,
    pagination: {
      el: '.swiper-pagination',
      clickable: true
    },
    navigation: {
      nextEl: '.swiper-button-next',
      prevEl: '.swiper-button-prev'
    }
  });
}

window.onload = loadSlides;
