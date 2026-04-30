import axios from "axios";
import { get_login_server_timings_url } from "../../utils/url";

async function getDatabaseServerTime() {
  try {
    const res = await axios.get(get_login_server_timings_url);
    const serverTime = res?.data?.data?.[0]?.ServerDateTime;

    if (!serverTime) return;

    // Attempt to parse the serverTime directly.
    const serverDate = new Date(serverTime);

    const check = serverDate.getTime() - Date.now();
    const serverDateTime = new Date(Date.now() + check);

    // Format to the desired format
    const year = serverDateTime.getFullYear();
    const month = String(serverDateTime.getMonth() + 1).padStart(2, "0");
    const day = String(serverDateTime.getDate()).padStart(2, "0");
    const hour = String(serverDateTime.getHours()).padStart(2, "0");
    const minute = String(serverDateTime.getMinutes()).padStart(2, "0");
    const second = String(serverDateTime.getSeconds()).padStart(2, "0");

    const formattedDateTime = `${year}-${month}-${day} ${hour}:${minute}:${second}`;

    return formattedDateTime;
  } catch (error) {
    console.log("error while fetching server time", error);
  }
}

export default getDatabaseServerTime;
