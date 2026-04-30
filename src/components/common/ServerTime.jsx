import axios from "axios";
import { get_login_server_timings_url } from "../../utils/url";
import GetButtons from "./ModalButtons";

export async function getServerTime() {
  try {
    const res = await axios.get(get_login_server_timings_url);
    const serverTime = res?.data?.data?.[0]?.ServerDateTime;

    if (!serverTime) return;

    return serverTime;
  } catch (error) {
    const { msgHeader, msg, msgType } = error.response.data.ShowMessage;
    modal.show({
      header: msgHeader,
      msg: msg,
      status: "error",
      footer: <GetButtons btnCode={msgType} />,
    });
  }
}
