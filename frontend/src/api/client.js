const demoMode = import.meta.env.VITE_DEMO_MODE === "true";
const demoUserKey = "carepoint-demo-user";
const demoAppointmentsKey = "carepoint-demo-appointments";
const demoSlots = ["09:00", "10:00", "11:00", "13:00", "14:00", "15:00"];
const demoSpecializations = [
  "General Medicine",
  "Cardiology",
  "Dermatology",
  "Pediatrics",
  "Orthopedics",
];
const demoDoctors = [
  { id: 1, name: "Dr. Maya Chen", specialization: "General Medicine", photo: "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=640&q=85", qualifications: "MBBS, MD (Internal Medicine)", experience: 12, bio: "Thoughtful, preventive care for every stage of life." },
  { id: 2, name: "Dr. James Wilson", specialization: "Cardiology", photo: "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?auto=format&fit=crop&w=640&q=85", qualifications: "MBBS, DM (Cardiology)", experience: 15, bio: "Specializes in heart health, prevention, and recovery." },
  { id: 3, name: "Dr. Sofia Patel", specialization: "Dermatology", photo: "https://images.unsplash.com/photo-1594824476967-48c8b964273f?auto=format&fit=crop&w=640&q=85", qualifications: "MBBS, MD (Dermatology)", experience: 9, bio: "Personalized care for skin, hair, and nail concerns." },
  { id: 4, name: "Dr. Daniel Brooks", specialization: "Pediatrics", photo: "https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&w=640&q=85", qualifications: "MBBS, MD (Pediatrics)", experience: 11, bio: "Kind, family-centered care for infants and children." },
  { id: 5, name: "Dr. Aisha Rahman", specialization: "Orthopedics", photo: "https://images.unsplash.com/photo-1551601651-2a8555f1a136?auto=format&fit=crop&w=640&q=85", qualifications: "MBBS, MS (Orthopedics)", experience: 13, bio: "Helping patients move comfortably through every season." },
  { id: 6, name: "Dr. Elena Garcia", specialization: "General Medicine", photo: "https://images.unsplash.com/photo-1551836022-d5d88e9218df?auto=format&fit=crop&w=640&q=85", qualifications: "MBBS, DNB (Family Medicine)", experience: 8, bio: "A practical, approachable partner in your health." },
  { id: 7, name: "Dr. Noah Kim", specialization: "Cardiology", photo: "https://images.unsplash.com/photo-1622902046580-2b47f47f5471?auto=format&fit=crop&w=640&q=85", qualifications: "MBBS, MD, DM (Cardiology)", experience: 10, bio: "Focused on compassionate, evidence-based heart care." },
  { id: 8, name: "Dr. Olivia Martin", specialization: "Dermatology", photo: "https://images.unsplash.com/photo-1582750433449-648ed127bb54?auto=format&fit=crop&w=640&q=85", qualifications: "MBBS, MD (Dermatology)", experience: 7, bio: "Combines medical expertise with individualized treatment." },
  { id: 9, name: "Dr. Ethan Lee", specialization: "Pediatrics", photo: "https://images.unsplash.com/photo-1581056771107-24ca5f033842?auto=format&fit=crop&w=640&q=85", qualifications: "MBBS, DCH, DNB", experience: 14, bio: "Supports healthy growth with a reassuring approach." },
  { id: 10, name: "Dr. Priya Nair", specialization: "Orthopedics", photo: "https://images.unsplash.com/photo-1537368910025-700350fe46c7?auto=format&fit=crop&w=640&q=85", qualifications: "MBBS, MS (Orthopedics)", experience: 6, bio: "Special interest in joint care and sports injuries." },
];

function getDemoUser() {
  const savedUser = localStorage.getItem(demoUserKey);
  return savedUser ? JSON.parse(savedUser) : null;
}

function getDemoAppointments() {
  const savedAppointments = localStorage.getItem(demoAppointmentsKey);
  return savedAppointments ? JSON.parse(savedAppointments) : [];
}

function demoApi(path, options = {}) {
  const url = new URL(path, window.location.origin);
  const method = options.method || "GET";
  const body = options.body ? JSON.parse(options.body) : {};
  const user = getDemoUser();

  if (url.pathname === "/api/session" && method === "GET") return { user };

  if (url.pathname === "/api/doctors" && method === "GET") {
    const specialization = url.searchParams.get("specialization");
    const doctors = specialization
      ? demoDoctors.filter((doctor) => doctor.specialization === specialization)
      : demoDoctors;
    return { doctors, specializations: demoSpecializations, slots: demoSlots };
  }

  if (url.pathname === "/api/doctors/availability" && method === "GET") {
    const doctorId = Number(url.searchParams.get("doctorId"));
    const date = url.searchParams.get("date");
    const selectedDoctor = demoDoctors.find((doctor) => doctor.id === doctorId);
    if (!selectedDoctor || !date) throw new Error("Choose a valid doctor and date.");
    const taken = getDemoAppointments()
      .filter((appointment) => appointment.doctor_id === doctorId && appointment.date === date && appointment.status === "booked")
      .map((appointment) => appointment.time);
    return { slots: demoSlots.filter((slot) => !taken.includes(slot)) };
  }

  if ((url.pathname === "/api/signup" || url.pathname === "/api/login") && method === "POST") {
    if (!body.email || !body.password) throw new Error("Enter an email and password.");
    const name = body.name || body.email.split("@")[0];
    const demoAccount = { id: `demo-${Date.now()}`, name, email: body.email };
    localStorage.setItem(demoUserKey, JSON.stringify(demoAccount));
    return { user: demoAccount };
  }

  if (url.pathname === "/api/logout" && method === "POST") {
    localStorage.removeItem(demoUserKey);
    return { ok: true };
  }

  if (url.pathname === "/api/appointments" && method === "GET") {
    if (!user) throw new Error("Please log in to continue.");
    return {
      appointments: getDemoAppointments()
        .filter((appointment) => appointment.user_id === user.id)
        .sort((a, b) => `${b.date} ${b.time}`.localeCompare(`${a.date} ${a.time}`)),
    };
  }

  if (url.pathname === "/api/appointments" && method === "POST") {
    if (!user) throw new Error("Please log in to continue.");
    const doctor = demoDoctors.find((item) => item.id === body.doctorId);
    if (!doctor || !demoSlots.includes(body.time) || !body.date) {
      throw new Error("Choose a valid doctor, date, and available time.");
    }
    const appointments = getDemoAppointments();
    const slotTaken = appointments.some((appointment) =>
      appointment.doctor_id === doctor.id
      && appointment.date === body.date
      && appointment.time === body.time
      && appointment.status === "booked");
    if (slotTaken) throw new Error("That time was just booked. Please choose another slot.");
    const appointment = {
      id: `demo-appointment-${Date.now()}`,
      user_id: user.id,
      doctor_id: doctor.id,
      doctor_name: doctor.name,
      specialization: doctor.specialization,
      photo: doctor.photo,
      date: body.date,
      time: body.time,
      status: "booked",
    };
    localStorage.setItem(demoAppointmentsKey, JSON.stringify([...appointments, appointment]));
    return { appointment };
  }

  const cancelMatch = url.pathname.match(/^\/api\/appointments\/([^/]+)\/cancel$/);
  if (cancelMatch && method === "PATCH") {
    if (!user) throw new Error("Please log in to continue.");
    const appointments = getDemoAppointments();
    const appointment = appointments.find((item) => item.id === cancelMatch[1] && item.user_id === user.id && item.status === "booked");
    if (!appointment) throw new Error("Appointment not found or already cancelled.");
    appointment.status = "cancelled";
    localStorage.setItem(demoAppointmentsKey, JSON.stringify(appointments));
    return { ok: true };
  }

  throw new Error("This action is not available in demo mode.");
}

export async function api(path, options = {}) {
  if (demoMode) return demoApi(path, options);
  const response = await fetch(path, {
    credentials: "same-origin",
    ...options,
    headers: {
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...(options.headers || {}),
    },
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || "Something went wrong.");
  return data;
}

export function localDateString(date = new Date()) {
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 10);
}

export function parseDateOnly(date) {
  if (date instanceof Date) {
    if (Number.isNaN(date.getTime())) return new Date(NaN);
    return new Date(date.getFullYear(), date.getMonth(), date.getDate());
  }

  const value = String(date ?? "").trim();
  const match = value.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!match) return new Date(NaN);

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const parsed = new Date(year, month - 1, day);
  if (
    parsed.getFullYear() !== year
    || parsed.getMonth() !== month - 1
    || parsed.getDate() !== day
  ) return new Date(NaN);

  return parsed;
}

export function formatDate(date) {
  const parsed = parseDateOnly(date);
  if (Number.isNaN(parsed.getTime())) return "Date unavailable";

  return parsed.toLocaleDateString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}
