import React, { useState, useEffect, useContext } from "react";
import { useNavigate } from "react-router-dom";
import UserContext from "../../store/UserContext";
import ChangePassword from "../ChangePassword";
import apiService from "../../services/apiService";