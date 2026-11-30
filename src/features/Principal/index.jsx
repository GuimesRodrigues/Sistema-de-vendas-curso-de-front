import { useEffect, useState } from "react";
import { LinearProgress } from "@mui/material";
import { Routes, Route, Outlet, Navigate } from "react-router"
import { useLocation, useNavigate } from "react-router";
import Menu from "../Menu";
import Home from "../../Pages/Home";
import Produtos from "../../Pages/Produtos";
import Vendas from "../../Pages/Vendas";
import Cliente from "../../Pages/Cliente";
import Login from "../../Pages/Login";
import api from "../../services/api";

function RotaProtegida(props){
    if(props.usuario) {
        return <Outlet/>
    } else {
        return <Navigate to={"/login"} replace/>
    }
}

export default function Principal(){
    const [carregando, setCarregando] = useState(true)
    const [usuario, setUsuario] = useState(null)
    const livres = ["/login","/"]
    let location = useLocation()
    let navegador = useNavigate()
    async function mudouRota(){
        setCarregando(true)
        try{
            let retorno = await api.get("/auth/me");
            setUsuario(retorno.data);
        } 
        catch(erro) {
            setUsuario(null)
            if(!livres.includes(location.pathname)){
                navegador("/login")
            }
            
        } finally {
            setCarregando(false)
        }
    }
    useEffect(()=>{mudouRota()},[location.pathname]);

    if(carregando){
        return <LinearProgress/>
    }
    return <>
        <Menu usuario={usuario}/>
        <Routes>
            <Route element={<RotaProtegida usuario={usuario}/>}>
                <Route path="/home" element={<Home />} />
                <Route path="/produtos" element={<Produtos />} />
                <Route path="/cliente" element={<Cliente/>} />
                <Route path="/vendas" element={<Vendas />} />
            </Route>
            <Route path="/login" element={
                <Login onLogin={(nomeUsuario) => setUsuario(nomeUsuario)} />
            } />
            <Route index element={<Home />} />
        </Routes>
    </>
}