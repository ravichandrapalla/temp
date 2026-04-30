// // src/App.js
// src/LoginComponent.js
import axios from "axios";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Login.css"; // Import the CSS file
// import { useDispatch } from "react-redux";
import { yupResolver } from "@hookform/resolvers/yup";
import Visibility from "@mui/icons-material/Visibility";
import VisibilityOff from "@mui/icons-material/VisibilityOff";
import {
  Button,
  Dialog,
  FormControl,
  IconButton,
  InputAdornment,
  InputLabel,
  Link,
  MenuItem,
  Select,
  TextField,
  useMediaQuery,
} from "@mui/material";
import { InfoIcon, Loader, LogIn } from "lucide-react";
import { useForm } from "react-hook-form";
import { useDispatch } from "react-redux";
import * as yup from "yup";
import BellIcon from "../../assets/Bellcon.png";
import { login, logout } from "../../redux/reducers/Display_Login_Reducer";
import {
  fetchVersion,
  get_login_server_timings_url,
  get_model_details_url,
  get_prodYear_details_url,
  get_sbu_details_url,
  get_state_details_url,
  onlogin_details_url,
} from "../../utils/url";
import AppModal from "../common/AppModal";
import NavbarComponent from "../NavBar/NavbarComponent";
import GetButtons from "../common/ModalButtons";

const formSchema = yup.object({
  staffNo: yup
    .string()
    .matches(
      /^[0-9]{6,8}$/,
      "Staff No must contain only numbers and be between 6 and 8 digits long"
    )
    .required("Staff No is required"),
  password: yup
    .string()
    .required("Password is required")
    .min(8, "Password must be at least 8 characters")
    .max(10, "Password must be max 10 characters")
    .matches(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_+{}\[\]:;<>,.?~\\/-]).{6,}$/,
      "Password must contain at least 8 characters, including a capital letter, a number, and a special character."
    )
    .test("no spaces", "Password cannot contain spaces", function (value) {
      return /^\S+$/.test(value); // Using regex to test for no whitespace
    }),
  //   yup.string()
  // .required('Password is required')
  // .min(8, 'Password must be at least 8 characters')
  // .max(8, 'Password must be exactly 8 characters')
  // .matches(
  //   /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_+{}\[\]:;<>,.?~\\/-]).*$/,
  //   'Password must contain at least one capital letter, one number, and one special character'
  // )
  // .notMatches(/\s/, 'Password cannot contain spaces')
  modelId: yup
    .number()
    .typeError("Model is required")
    .required("Model is required"),
  sbuId: yup.number().typeError("SBU is required").required("SBU is required"),
  stateId: yup
    .number()
    .typeError("State is required")
    .required("State is required"),
  prodYear: yup.string().required("Production Year is required"),
});

function LoginComponent() {
  const isHd = useMediaQuery("(max-width:1337px)");

  const [modalOpen, setModalOpen] = useState(false);
  const [popupMsg, setPopupMsg] = useState({ message: {} });
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const {
    register,
    handleSubmit,
    formState: { errors },
    control,
    reset,
    watch,
    setValue,
  } = useForm({
    resolver: yupResolver(formSchema),
    defaultValues: {
      staffNo: "",
      password: "",
      modelId: "",
      sbuId: "",
      stateId: "",
      prodYear: "",
    },
    mode: "onChange",
  });
  const watching = watch();

  const selectedModelId = watch("modelId");

  const selectedStateId = watch("stateId");
  const selectedSbuId = watch("sbuId");

  const [formErrors, setFormErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);

  const [models, setModels] = useState([]);
  const [states, setStates] = useState([]); // Added States state
  const [prodYears, setProdYears] = useState([]); //New state for prod years
  const [sbuDetails, setSbuDetails] = useState([]); //New state for SBU
  const [loginResponse, setLoginResponse] = useState(null);

  const [loginDetails, setLoginDetails] = useState("");
  const [loadingModels, setLoadingModels] = useState(true);
  const [loadingStates, setLoadingStates] = useState(true);
  const [loadingSbu, setloadingSbu] = useState(true);
  const [loadingProdYears, setloadingProdYears] = useState(true);

  const [errorModels, setErrorModels] = useState(null);
  const [errorStates, setErrorStates] = useState(null);
  const [errorProdYears, setErrorProdYears] = useState(null);
  const [errorSbu, setErrorSbu] = useState(null);
  // const [selectedModelId, setSelectedModelId] = useState(null);
  // const [selectedStateId, setSelectedStateId] = useState(null);
  const [selectedProdYear, setselectedProdYear] = useState("");
  const [StaffNo, setStaffNo] = useState("");
  const [password, setPassword] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [modalName, setModalName] = useState("");
  const [apiLoading, setApiLoading] = useState(false);
  // const [userDatetails, setUserDetails] = useState({});
  const ipAddress = "192.168.1.1";

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isInfo, setIsInfo] = useState({});
  const handleInfo = () => {
    fetchVersionDetails();
    setIsDialogOpen(true); // Open the dialog
  };
  const handleDialogClose = () => {
    setIsDialogOpen(false); // Close the dialog
  };
  const fetchVersionDetails = async () => {
    try {
      const response = await axios.get(fetchVersion);
      if (response.status === 200) {
        setIsInfo(response.data);
      }
    } catch (error) {
      const { msgHeader, msg } = error.response.data.ShowMessage;
      modal.show({
        header: msgHeader,
        msg: msg,
        status: "error",
        footer: <GetButtons btnCode={0} />,
      });
    }
  };

  // Fetch Model Data
  useEffect(() => {
    const fetchModelData = async () => {
      try {
        //'http://172.193.8.251:8088/Login/getModelDetails'
        const response = await axios.get(get_model_details_url);
        if (response.data.Status === "OK") {
          setModels(response.data.data);
          setValue("modelId", response.data?.data[0]?.ModelId);
        } else {
          setErrorModels("Error fetching models: " + response.data.Message);
        }
      } catch (error) {
        setErrorModels(error.message);
        const { msgHeader, msg } = error.response.data.ShowMessage;
        modal.show({
          header: msgHeader,
          msg: msg,
          status: "error",
          footer: <GetButtons btnCode={0} />,
        });
      } finally {
        setLoadingModels(false);
      }
    };
    dispatch(logout());
    fetchModelData();
  }, []);

  // Fetch Sbu Data
  useEffect(() => {
    const fetchSbuData = async () => {
      try {
        //'http://172.193.8.251:8088/Login/getSbuDetails'
        const response = await axios.get(get_sbu_details_url);
        if (response.data.Status === "OK") {
          setSbuDetails(response.data.data);
          setValue("sbuId", response.data?.data[0]?.SbuId);
        } else {
          setErrorSbu("Error fetching models: " + response.data.Message);
        }
      } catch (error) {
        setErrorSbu(error.message);
        const { msgHeader, msg } = error.response.data.ShowMessage;
        modal.show({
          header: msgHeader,
          msg: msg,
          status: "error",
          footer: <GetButtons btnCode={0} />,
        });
      } finally {
        setloadingSbu(false);
      }
    };
    fetchSbuData();
  }, []);
  // Fetch State Data
  useEffect(() => {
    const fetchStateData = async () => {
      try {
        // const response = await axios.get('http://172.193.8.251:8088/Login/getStateDetails');
        const response = await axios.get(get_state_details_url);

        if (response.data.Status === "OK") {
          setStates(response.data.data);
          setValue("stateId", "");
        } else {
          setErrorStates("Error fetching states: " + response.data.Message);
        }
      } catch (error) {
        setErrorStates(error.message);
        const { msgHeader, msg } = error.response.data.ShowMessage;
        modal.show({
          header: msgHeader,
          msg: msg,
          status: "error",
          footer: <GetButtons btnCode={0} />,
        });
      } finally {
        setLoadingStates(false);
      }
    };

    fetchStateData();
  }, [watch("sbuId")]);

  // useEffect(() => {
  //   setValue("prodYear", "");
  // }, [selectedStateId]);

  // Fetch ProdYear Data using request body
  useEffect(() => {
    setValue("prodYear", "");
    const fetchProdYears = async () => {
      if (selectedModelId && selectedStateId) {
        try {
          const Obj = {
            ModelId: selectedModelId,
            StateId: selectedStateId,
            sbuId: selectedSbuId,
          };
          //'http://172.193.8.251:8088/Login/getProductionYear'
          const response = await axios.post(get_prodYear_details_url, Obj);

          if (response.data.Status === "OK") {
            const availableProdYearsArray = response?.data?.data?.map(
              (obj) => obj.ProdYear
            );
            setProdYears(availableProdYearsArray);
          } else {
            setProdYears([]);
            setErrorProdYears(
              "Error fetching prod years: " + response.data.Message
            );
          }
        } catch (error) {
          setErrorProdYears(error.message);
          const { msgHeader, msg } = error.response.data.ShowMessage;
          modal.show({
            header: msgHeader,
            msg: msg,
            status: "error",
            footer: <GetButtons btnCode={0} />,
          });
        } finally {
          setloadingProdYears(false);
        }
      }
    };
    setValue("prodYear", "");
    setProdYears([]);
    fetchProdYears();
  }, [selectedModelId, selectedStateId]);

  const validatePassword = (password) => {
    const regex =
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_+{}\[\]:;<>,.?~\\/-]).{8,}$/;
    return regex.test(password);
  };
  // const handleSubmit = (e) => {
  //   e.preventDefault();

  //   console.log('Login Info:', { StaffNo, password, selectedModelId,selectedSbuId, selectedStateId, selectedProdYear });
  // };
  // const evaluateFields = () => {
  //   const errors = {};
  //   if (!StaffNo) errors.staffNo = true;
  //   if (!password) errors.password = true;
  //   if (!selectedModelId) errors.model = true;
  //   if (!selectedSbuId) errors.sbuId = true;
  //   if (!selectedStateId) errors.stateId = true;
  //   if (!selectedProdYear) errors.prodYear = true;
  //   return errors;
  // };

  const handleOnSubmit = async () => {
    // if (Object.keys(errors).length > 0) {
    //   setFormErrors(errors);
    //   return;
    // }

    // if (!validatePassword(password)) {
    //   setPasswordError(
    //     "Password must contain at least 8 characters, including a capital letter, a number, and a special character."
    //   );
    //   return;
    // }
    const { staffNo, password, modelId, sbuId, stateId } = watch();
    const requestBody = {
      StaffNo: Number(staffNo),
      Password: password,
      //ModelId: selectedModelId,
      SbuId: sbuId,
      //StateId: selectedStateId,
      //ProdYear: selectedProdYear,
      IpAddress: ipAddress,
    };
    //'http://172.193.8.251:8088/Login/onLoginSubmit'
    setApiLoading(true);
    try {
      const response = await axios.post(onlogin_details_url, requestBody);
      // setUserDetails(response.data);

      // Handle successful login (e.g., redirect)
      if (response.data.Status === "OK") {
        const userData = response?.data?.data;

        //dispatch(login(loginResponse));
        // Prepare data to pass to the next screen
        const serverTime = await getServerTime();
        const currentSelectedModal = models?.find(
          (ele) => ele.ModelId === selectedModelId
        );
        const stateCode = states.find(
          (s) => s.StateId === selectedStateId
        ).StateCode;

        const loginData = {
          StaffNo: staffNo,
          modelId: selectedModelId,
          sbuId: selectedSbuId,
          sbuName: sbuDetails.find((obj) => obj.SbuId === sbuId).SbuName,
          stateId: selectedStateId,
          stateCode: stateCode,
          prodYear: watch("prodYear"),
          user: response?.data?.data,
          serverTime: serverTime,
          modelName: currentSelectedModal,
        };

        dispatch(login(loginData));

        // Navigate to the menu screen and pass the data
        // navigate("/preprod", { state: loginData });
        navigate("/mainmenu");

        return;
      }
      // else {
      //   // Handle login failure
      //   alert("Login Failed: " + response.data.Message);
      // }
    } catch (error) {
      const { msgHeader, msg, msgType } = error.response.data.ShowMessage;
      const newState = {
        message: {
          header: msgHeader,
          body: msg,
          buttonCode: msgType,
        },
      };

      setPopupMsg(newState);
      setModalOpen(true);
      // alert(
      //   "Login Failed: " +
      //     (error.response ? error.response.data : error.message)
      // );
    } finally {
      reset();
      setShowPassword(false);
    }
    setApiLoading(false);
  };

  const handleInputChange = (event) => {
    const inputValue = event.target.value;
    const parsedInt = parseInt(inputValue, 10); //Radix 10 is crucial

    if (!isNaN(parsedInt)) {
      // Validate
      setStaffNo(parsedInt); //Update with the integer value
    } else {
      setStaffNo(""); //Reset to empty string if not a valid number
    }
  };

  const handleProdYearChange = (event) => {
    // Use event.target.value to get the selected value
    setselectedProdYear(event.target.value);
  };
  async function getServerTime() {
    try {
      const resp = await axios.get(`${get_login_server_timings_url}`);
      const serverTime = resp?.data.data[0].ServerDateTime;
      return serverTime;
    } catch (error) {
      console.log(error);
      const { msgHeader, msg } = error.response.data.ShowMessage;
      modal.show({
        header: msgHeader,
        msg: msg,
        status: "error",
        footer: <GetButtons btnCode={0} />,
      });
      return error;
    }
  }
  useEffect(() => {}, [modalName]);
  const handleStateDataLogic = (e) => {
    setSelectedStateId(parseInt(e.target.value, 10));
  };
  return (
    <div className="h-full">
      <div className="w-full h-full overflow-hidden">
        <NavbarComponent />
        <div className="w-full h-full flex flex-col items-center">
          <h1 className="text-xl md:text-2xl xl:text-xl 2xl:text-4xl text-blue-600 font-bold tracking-widest pt-4 ">
            SECURED MANUFACTURING FACILITY 1.0 FOR SEC
          </h1>
          <h2 className="text-xl md:text-2xl xl:text-xl 2xl:text-4xl text-blue-600 font-bold tracking-widest pt-2">
            EVM/VVPAT
          </h2>
          <div className="p-4 w-[30%] md:w-[30%] xl:w-[30%] 2xl:w-[25%] rounded-xl flex flex-col  shadow-[0_0_2px_2px_#367f5780] bg-[#80808012] mt-20 md:mt-4 2xl:mt-8">
            <img
              src={BellIcon}
              alt="logo"
              width="50%"
              className="self-center"
            />
            <h2 className="self-center text-xl xl:text-2xl 2xl:text-3xl font-bold mb-4 tracking-wide">
              Login
            </h2>
            <form
              onSubmit={handleSubmit(handleOnSubmit)}
              className="flex flex-col space-y-4"
            >
              <div className="flex flex-col">
                <TextField
                  label="Staff No"
                  type="text"
                  {...register("staffNo")}
                  // value={StaffNo}
                  // onChange={handleInputChange}
                  placeholder="Enter your StaffNo"
                  error={!!errors?.staffNo}
                  helperText={errors.staffNo?.message}
                  sx={{
                    "& .MuiInputBase-root": {
                      height: isHd ? 40 : 50,
                    },
                    "& .MuiFormLabel-root": {
                      top: isHd ? "-6px" : "0px",
                    },
                  }}
                />
              </div>
              <div className="flex flex-col">
                <TextField
                  sx={{
                    "& .MuiInputBase-root": {
                      height: isHd ? 40 : 50,
                    },
                    "& .MuiFormLabel-root": {
                      top: isHd ? "-6px" : "",
                    },
                  }}
                  type={showPassword ? "text" : "password"}
                  {...register("password")}
                  label="Password"
                  id="password"
                  // value={password}
                  // onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  error={!!errors?.password}
                  helperText={errors?.password?.message}
                  InputProps={{
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton
                          aria-label="toggle password visibility"
                          onClick={() => setShowPassword(!showPassword)}
                        >
                          {showPassword ? <VisibilityOff /> : <Visibility />}
                        </IconButton>
                      </InputAdornment>
                    ),
                  }}
                  // required
                />
                {/* {passwordError && <div className="error">{passwordError}</div>} */}
              </div>
              <div className="form-group">
                <FormControl
                  variant="outlined"
                  fullWidth
                  sx={{
                    "& .MuiInputBase-root": {
                      height: isHd ? 40 : 50,
                    },
                    "& .MuiFormLabel-root": {
                      top: isHd ? "-6px" : "",
                    },
                  }}
                  error={!!errors?.modelId}
                >
                  <InputLabel id="modal-id">Select Model</InputLabel>
                  <Select
                    label="Select an option"
                    {...register("modelId")}
                    labelId="modal-id"
                    value={watch("modelId")}
                    id="id-status"

                    // helperText={errors.modelId?.message}

                    // onChange={(e) => {
                    //   setSelectedModelId(parseInt(e.target.value, 10));
                    // }}
                  >
                    {models?.map((o) => (
                      <MenuItem key={o.ModelId} value={o.ModelId}>
                        {o.ModelName}
                      </MenuItem>
                    ))}
                  </Select>
                  {errors?.modelId && (
                    <p className="text-red-600 text-sm pl-3">
                      {errors?.modelId?.message}
                    </p>
                  )}
                </FormControl>
              </div>
              <div className="form-group">
                <FormControl
                  variant="outlined"
                  fullWidth
                  sx={{
                    "& .MuiInputBase-root": {
                      height: isHd ? 40 : 50,
                    },
                    "& .MuiFormLabel-root": {
                      top: isHd ? "-6px" : "",
                    },
                  }}
                  error={!!errors?.sbuId}
                  // helperText={errors.sbuId?.message}
                >
                  <InputLabel id="sbu-id">Select SBU</InputLabel>
                  <Select
                    label="Select an option"
                    {...register("sbuId")}
                    labelId="sbu-id"
                    value={watch("sbuId")}
                    id="id-status"

                    // error={formErrors.sbuId}
                    // onChange={(e) => {
                    //   setselectedSbuId(parseInt(e.target.value, 10));
                    // }}
                  >
                    {sbuDetails.map((sbu) => (
                      <MenuItem key={sbu.SbuId} value={sbu.SbuId}>
                        {sbu.SbuName}
                      </MenuItem>
                    ))}
                  </Select>
                  {errors?.sbuId && (
                    <p className="text-red-600 text-sm pl-3">
                      {errors?.sbuId?.message}
                    </p>
                  )}
                </FormControl>
              </div>
              <div className="form-group">
                <FormControl
                  variant="outlined"
                  fullWidth
                  sx={{
                    "& .MuiInputBase-root": {
                      height: isHd ? 40 : 50,
                    },
                    "& .MuiFormLabel-root": {
                      top: isHd ? "-6px" : "",
                    },
                  }}
                  error={!!errors?.stateId}
                >
                  <InputLabel id="states">Select State</InputLabel>
                  <Select
                    label="Select an option"
                    {...register("stateId")}
                    labelId="states"
                    value={watch("stateId")}
                    id="id-status"
                    // error={formErrors.stateId}
                    // onChange={(e) => handleStateDataLogic(e)}
                  >
                    {states.map((state) => (
                      <MenuItem key={state.StateId} value={state.StateId}>
                        {state.StateName}
                      </MenuItem>
                    ))}
                  </Select>
                  {errors?.stateId && (
                    <p className="text-red-600 text-sm pl-3">
                      {errors?.stateId?.message}
                    </p>
                  )}
                </FormControl>
              </div>
              <div className="form-group">
                <FormControl
                  variant="outlined"
                  fullWidth
                  sx={{
                    "& .MuiInputBase-root": {
                      height: isHd ? 40 : 50,
                    },
                    "& .MuiFormLabel-root": {
                      top: isHd ? "-6px" : "",
                    },
                  }}
                  error={!!errors?.prodYear}
                  helperText={errors.prodYear?.message}
                >
                  <InputLabel id="prodYears">Production Year</InputLabel>
                  <Select
                    label="Select an option"
                    {...register("prodYear")}
                    labelId="prodYears"
                    value={watch("prodYear")}
                    // onChange={handleProdYearChange}
                    id="id-status"
                  >
                    {prodYears?.map((year) => (
                      <MenuItem key={year} value={year}>
                        {year}
                      </MenuItem>
                    ))}
                  </Select>
                  {errors?.prodYear && (
                    <p className="text-red-600 text-sm pl-3">
                      {errors?.prodYear?.message}
                    </p>
                  )}
                </FormControl>
              </div>
              <div className="w-full flex justify-center mt-6">
                {/* <button
                  type="submit"
                  className="p-2 flex justify-center  text-white bg-gray-600 rounded-xl"
                  disabled={apiLoading}
                >
                  {apiLoading ? (
                    <Loader className="animate-spin" />
                  ) : (
                    // <div className="flex space-x-4 items-center">
                    //   <LogIn className="animate-pulse" size={isHd ? 20 : 30} />
                    //   <div bg="bg-amber-500">
                    //     <span className="tracking-wider text-sm 2xl:text-2xl">
                    //       {" "}
                    //       Login
                    //     </span>
                    //   </div>
                    // </div>
                   
                  )}
                </button> */}
                {apiLoading ? (
                  <Loader className="animate-spin" />
                ) : (
                  <Button variant="contained" type="submit">
                    <LogIn className="pr-[0.5rem]" size={isHd ? 20 : 30} />{" "}
                    Login
                  </Button>
                )}
              </div>
              <div className="flex justify-center space-x-4 items-center">
                <div>
                  <Link
                    onClick={() => navigate("/forgetPassword")}
                    className="text-blue-600 underline text-lg md:text-sm font-normal hover:cursor-pointer"
                  >
                    Forgot Password?
                  </Link>
                  {/* <Button
                    variant="text"
                    onClick={() => navigate("/forgetPassword")}
                    className="text-blue-600 underline text-lg md:text-sm font-normal"
                  >
                    Forgot Password?
                  </Button> */}
                </div>
                <div className="cursor-pointer ml-2" onClick={handleInfo}>
                  <InfoIcon size={20} />
                </div>
              </div>
            </form>
          </div>
          <AppModal
            message={popupMsg}
            open={modalOpen}
            onClose={() => setModalOpen(false)}
          />
        </div>
        <Dialog
          open={isDialogOpen}
          onClose={handleDialogClose}
          aria-labelledby="alert-dialog-title"
          aria-describedby="alert-dialog-description"
          sx={{
            "& .MuiDialog-paper": {
              width: "80%",
              maxWidth: "600px",
            },
          }}
        >
          {/* Add dialog content here */}
          <div>
            <div className="w-full rounded-none text-white text-center bg-[#367f5780] text-2xl py-6 hover:bg-[#367f5780]">
              Version Info
            </div>
            <div className="p-10 text-lg text-center">
              <h3 className="mb-2">
                Version: <span className="font-bold">{isInfo?.version}</span>{" "}
              </h3>
              <h3>
                Date: <span className="font-bold">{isInfo?.timestamp}</span>
              </h3>
            </div>
            {/* <hr className="mb-3 ml-2 mr-2" /> */}
          </div>
        </Dialog>
      </div>
    </div>
  );
}

export default LoginComponent;
