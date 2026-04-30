function extractShowMessage(error) {
  const showMsg =
    error?.response?.data?.ShowMessage || error?.response?.ShowMessage;

  if (!showMsg) return null;

  return {
    header: showMsg.msgHeader || "Error",
    message: showMsg.msg || "Something went wrong",
    type: showMsg.msgType ?? 0,
  };
}
export default extractShowMessage;
