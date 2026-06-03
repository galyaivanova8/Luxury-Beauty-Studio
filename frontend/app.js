const form = document.getElementById("bookingForm");
const appointmentsContainer = document.getElementById("appointments");
const timeSelect = document.getElementById("time");
const dateInput = document.getElementById("date");

let appointments = [];

function getServiceIcon(service) {
  if (service.includes("Маникюр")) return "💅";
  if (service.includes("Мигли")) return "👁️";
  if (service.includes("Грим")) return "💄";
  return "✨";
}

function formatDate(dateValue) {
  if (dateValue.includes("T")) {
    return dateValue.split("T")[0];
  }

  return dateValue;
}

function generateTimes() {
  const selectedDate = dateInput.value;

  timeSelect.innerHTML = `<option value="">Изберете час</option>`;

  const bookedTimes = appointments
    .filter(item => formatDate(item.appointment_date) === selectedDate)
    .map(item => item.appointment_time.substring(0, 5));

  for (let hour = 9; hour <= 19; hour++) {
    const time = String(hour).padStart(2, "0") + ":00";

    if (!bookedTimes.includes(time)) {
      timeSelect.innerHTML += `<option value="${time}">${time}</option>`;
    }
  }
}

function loadAppointments() {
  fetch("http://localhost:3000/appointments")
    .then(response => response.json())
    .then(data => {
      appointments = data;
      appointmentsContainer.innerHTML = "";

      generateTimes();

      if (data.length === 0) {
        appointmentsContainer.innerHTML = `
          <div class="empty">Все още няма записани часове.</div>
        `;
        return;
      }

      data.forEach(item => {
        appointmentsContainer.innerHTML += `
          <div class="appointment">
            <div class="info">
              <strong>${getServiceIcon(item.service)} ${item.service}</strong><br>
              Клиент: ${item.client_name}<br>
              Телефон: ${item.phone}<br>
              Дата: ${formatDate(item.appointment_date)}<br>
              Час: ${item.appointment_time.substring(0, 5)}
            </div>

            <button class="delete-btn" onclick="deleteAppointment(${item.id})">
              Изтрий
            </button>
          </div>
        `;
      });
    });
}

dateInput.addEventListener("change", generateTimes);

form.addEventListener("submit", function(event) {
  event.preventDefault();

  const appointment = {
    client_name: document.getElementById("clientName").value,
    phone: document.getElementById("phone").value,
    service: document.getElementById("service").value,
    appointment_date: document.getElementById("date").value,
    appointment_time: document.getElementById("time").value
  };

  fetch("http://localhost:3000/appointments", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(appointment)
  })
    .then(response => {
      if (!response.ok) {
        return response.json().then(data => {
          alert(data.error);
        });
      }

      form.reset();
      loadAppointments();
    });
});

function deleteAppointment(id) {
  if (!confirm("Сигурни ли сте, че искате да изтриете този час?")) {
    return;
  }

  fetch("http://localhost:3000/appointments/" + id, {
    method: "DELETE"
  }).then(() => {
    loadAppointments();
  });
}

loadAppointments();