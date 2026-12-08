const appointmentEvents = require('../events/appointmentEvents');

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

appointmentEvents.on('appointment-booked', async (payload) => {
  try {
    const startTs = new Date().toISOString();
    console.log(
      `[REMINDER] start | ${startTs} | ${payload.appointmentNo} | Doctor: ${payload.doctorName} | ${payload.date} ${payload.timeSlot}`
    );

    // Simulate non-blocking 2-second SMS reminder dispatch
    await delay(2000);

    const doneTs = new Date().toISOString();
    console.log(
      `[REMINDER] done  | ${doneTs} | ${payload.appointmentNo} | SMS reminder dispatched`
    );
  } catch (err) {
    console.error('[REMINDER] error | Failed to process SMS reminder:', err.message);
  }
});

appointmentEvents.on('error', (err) => {
  console.error('[REMINDER] emitter error:', err.message);
});
