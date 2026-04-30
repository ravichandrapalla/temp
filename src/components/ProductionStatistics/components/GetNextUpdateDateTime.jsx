export function calculateNext15Minutes(currentDateTimeString) {
  // Parse the current date time string into a Date object.
  const currentDateTime = new Date(currentDateTimeString);

  // Check if the input is a valid Date object
  if (isNaN(currentDateTime.getTime())) {
    return "Invalid Date Input";
  }

  // Add 15 minutes to the current date time.
  currentDateTime.setTime(currentDateTime.getTime() + 15 * 60 * 1000); // 15 minutes * 60 seconds * 1000 milliseconds

  // Format the date time back to the desired string format (YYYY-MM-DD HH:mm:ss).
  const year = currentDateTime.getFullYear();
  const month = String(currentDateTime.getMonth() + 1).padStart(2, "0"); // Months are 0-indexed
  const day = String(currentDateTime.getDate()).padStart(2, "0");
  const hours = String(currentDateTime.getHours()).padStart(2, "0");
  const minutes = String(currentDateTime.getMinutes()).padStart(2, "0");
  const seconds = String(currentDateTime.getSeconds()).padStart(2, "0");

  return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
}
