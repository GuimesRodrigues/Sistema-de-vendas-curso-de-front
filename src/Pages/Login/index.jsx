import { Alert, Box, Button, Paper, Stack, TextField, Typography } from "@mui/material";
import api from "../../services/api";
import { useState } from "react";
import { useNavigate } from "react-router";
import DialogCadastrar from "./DialogCadastrar";

export default function Login({ onLogin }){
    const [mensagem, setMensagem] = useState("")
    const [exibirCadastro, setExibirCadastro] = useState(false)
    const navegador = useNavigate()

    async function logar(formData) {
        const username = formData.get("username")
        const password = formData.get("password")
        try {
            setMensagem("")
            await api.post("/auth/login", {
                username,
                password
            })
            onLogin(username)
            navegador("/home")
        } catch (error) {
            setMensagem(error.response.data.mensagem)
        }
    }

    return <>
    <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "100vh" }}>
        <Paper sx={{
            flex: "1",
            maxWidth: "sm",
            maxHeight: "sm",
            p: 5 }}>
            <Typography variant="h3" align="center" sx={{mb:2}}>
                Login
            </Typography>
            <form action={logar}>
                <Stack spacing={2}>
                    <TextField label="Usuario" name="username" required />
                    <TextField label="Senha" name="password" type="password" required />
                    <Box sx={{display:"flex", justifyContent: "space-around"}}>
                        <Button type="button" onClick={()=>setExibirCadastro(true)}>Cadastrar</Button>
                        <Button type="submit">Login</Button>
                    </Box>
                    {mensagem&& 
                    <Alert severity="error">{mensagem}</Alert>}
                </Stack>
            </form>
        </Paper>
        {exibirCadastro &&
            <DialogCadastrar
                open={exibirCadastro}
                onFechar={() => setExibirCadastro(false)}
                onCancelar={() => setExibirCadastro(false)}
            />
        }
    </Box>
    </>
}