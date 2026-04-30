// // src/App.js
// src/LoginComponent.js
import React, { useState, useEffect } from "react";
import "./Login.css"; // Import the CSS file
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { DisplayLoginAction } from "../../redux/action/Display_Login_Action";
import { login } from "../../redux/reducers/Display_Login_Reducer";
import BellIcon from "../../assets/Bellcon.png";
import {
  get_state_details_url,
  get_sbu_details_url,
  get_model_details_url,
  get_prodYear_details_url,
  onlogin_details_url,
  get_login_server_timings_url,
} from "../../utils/url";
import { Loader, LogIn } from "lucide-react";
import {
  FormControl,
  IconButton,
  InputAdornment,
  InputLabel,
  MenuItem,
  Select,
  TextField,
} from "@mui/material";
import VisibilityOff from "@mui/icons-material/VisibilityOff";
import Visibility from "@mui/icons-material/Visibility";
import * as yup from "yup";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import GetButtons from "../common/ModalButtons";

function Login() {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const validationSchema = yup.object({
    staffNo: yup.string().required("Staff No is required"),
    password: yup
      .string()
      .required("Password is required")
      .matches(
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_+{}\[\]:;<>,.?~\\/-]).{8,}$/,
        "Password must contain at least 8 characters, including a capital letter, a number, and a special character."
      ),
    modelId: yup.number().required("Model is required"),
    sbuId: yup.number().required("SBU is required"),
    stateId: yup.number().required("State is required"),
    prodYear: yup.string().required("Production Year is required"),
  });

  const {
    register,
    handleSubmit,
    formState: { errors },
    control,
    reset,
    watch,
  } = useForm({
    resolver: yupResolver(validationSchema),
  });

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
  const [apiLoading, setApiLoading] = useState(false);

  const ipAddress = "192.168.1.1";

  // Fetch Model Data
  useEffect(() => {
    const fetchModelData = async () => {
      try {
        const response = await axios.get(get_model_details_url);

        if (response.data.Status === "OK") {
          setModels(response.data.data);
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
    fetchModelData();
  }, []);

  // Fetch Sbu Data
  useEffect(() => {
    const fetchSbuData = async () => {
      try {
        const response = await axios.get(get_sbu_details_url);
        if (response.data.Status === "OK") {
          setSbuDetails(response.data.data);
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
        const response = await axios.get(get_state_details_url);
        if (response.data.Status === "OK") {
          setStates(response.data.data);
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
  }, []);

  // Fetch ProdYear Data using request body
  useEffect(() => {
    const fetchProdYears = async () => {
      if (watch("modelId") && watch("stateId")) {
        try {
          const Obj = {
            ModelId: watch("modelId"),
            StateId: watch("stateId"),
          };
          const response = await axios.post(get_prodYear_details_url, Obj);
          if (response.data.Status === "OK") {
            setProdYears(response.data.data);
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
    fetchProdYears();
  }, [watch("modelId"), watch("stateId")]);

  const onSubmit = async (data) => {
    setApiLoading(true);
    try {
      const requestBody = {
        StaffNo: data.staffNo,
        Password: data.password,
        SbuId: data.sbuId,
        ModelId: data.modelId,
        StateId: data.stateId,
        ProdYear: data.prodYear,
        IpAddress: ipAddress,
      };

      const response = await axios.post(onlogin_details_url, requestBody);

      if (response.data.Status === "OK") {
        const userData = response?.data?.data;
        const serverTime = await getServerTime();
        const currentSelectedModal = models?.find(
          (ele) => ele.ModelId === data.modelId
        );
        const stateCode = states.find(
          (s) => s.StateId === data.stateId
        ).StateCode;

        const loginData = {
          StaffNo: data.staffNo,
          modelId: data.modelId,
          sbuId: data.sbuId,
          stateId: data.stateId,
          stateCode: stateCode,
          prodYear: data.prodYear,
          user: userData,
          serverTime: serverTime,
          modelName: currentSelectedModal,
        };

        dispatch(login(loginData));
        navigate("/mainmenu");
      } else {
        alert("Login Failed: " + response.data.Message);
      }
    } catch (error) {
      const { msgHeader, msg } = error.response.data.ShowMessage;
      modal.show({
        header: msgHeader,
        msg: msg,
        status: "error",
        footer: <GetButtons btnCode={0} />,
      });
    } finally {
      setApiLoading(false);
    }
  };

  async function getServerTime() {
    try {
      const resp = await axios.get(`${get_login_server_timings_url}`);
      const serverTime = resp?.data.data[0].ServerDateTime;
      return serverTime;
    } catch (error) {
      // return error;
      const { msgHeader, msg } = error.response.data.ShowMessage;
      modal.show({
        header: msgHeader,
        msg: msg,
        status: "error",
        footer: <GetButtons btnCode={0} />,
      });
    }
  }

  return (
    <div className="w-full h-full flex flex-col items-center">
      <h1 className="text-5xl md:text-2xl text-blue-600 font-bold tracking-widest pt-4">
        SECURED MANUFACTURING FACILITY 1.0 FOR SEC
      </h1>
      <h2 className="text-4xl md:text-2xl text-blue-600 font-bold tracking-widest pt-2">
        EVM/VVPAT
      </h2>
      <div className="p-4 w-[25%] md:w-[20%] rounded-xl flex flex-col  shadow-[0_0_2px_2px_#367f5780] bg-[#80808012] mt-20 md:mt-4">
        <img src={BellIcon} alt="logo" width="50%" className="self-center" />
        <h2 className="self-center text-xl font-bold mb-4 tracking-wide">
          Login
        </h2>
        <form onSubmit={handleSubmit}>
          <TextField
            label="Staff No"
            {...register("staffNo")}
            error={!!errors.staffNo}
            helperText={errors.staffNo?.message}
            sx={{
              "& .MuiInputBase-root": {
                height: 50,
              },
            }}
          />
          <TextField
            type="password"
            label="Password"
            {...register("password")}
            error={!!errors.password}
            helperText={errors.password?.message}
            InputProps={{
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton
                    aria-label="toggle password visibility"
                    onClick={() => {
                      // Implement show/hide password logic here if needed
                    }}
                  >
                    {/*  <VisibilityOff /> or <Visibility /> based on state */}
                  </IconButton>
                </InputAdornment>
              ),
            }}
          />
          <FormControl variant="outlined" fullWidth>
            <InputLabel id="model-id">Select Model</InputLabel>
            <Select
              label="Select an option"
              labelId="model-id"
              {...register("modelId")}
              error={!!errors.modelId}
              helperText={errors.modelId?.message}
            >
              {models.map((model) => (
                <MenuItem key={model.ModelId} value={model.ModelId}>
                  {model.ModelName}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
          <FormControl variant="outlined" fullWidth>
            <InputLabel id="sbu-id">Select SBU</InputLabel>
            <Select
              label="Select an option"
              labelId="sbu-id"
              {...register("sbuId")}
              error={!!errors.sbuId}
              helperText={errors.sbuId?.message}
            >
              {sbuDetails.map((sbu) => (
                <MenuItem key={sbu.SbuId} value={sbu.SbuId}>
                  {sbu.SbuName}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
          <FormControl variant="outlined" fullWidth>
            <InputLabel id="state-id">Select State</InputLabel>
            <Select
              label="Select an option"
              labelId="state-id"
              {...register("stateId")}
              error={!!errors.stateId}
              helperText={errors.stateId?.message}
            >
              {states.map((state) => (
                <MenuItem key={state.StateId} value={state.StateId}>
                  {state.StateName}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
          <FormControl variant="outlined" fullWidth>
            <InputLabel id="prod-year-id">Select Production Year</InputLabel>
            <Select
              label="Select an option"
              labelId="prod-year-id"
              {...register("prodYear")}
              error={!!errors.prodYear}
              helperText={errors.prodYear?.message}
            >
              {prodYears.map((year) => (
                <MenuItem key={year.ProdYear} value={year.ProdYear}>
                  {year.ProdYear}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
          <div className="w-full flex justify-center mt-6">
            <button
              type="submit"
              className="px-2  w-35 flex justify-center bg-black text-white"
              disabled={apiLoading}
            >
              {apiLoading ? (
                <Loader className="animate-spin" />
              ) : (
                <div className="flex space-x-4">
                  <LogIn className="animate-pulse" />
                  <div>
                    <span className="tracking-wider"> Login</span>
                  </div>
                </div>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
export default Login;
