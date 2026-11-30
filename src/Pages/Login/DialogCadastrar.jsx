import { Alert, Button, Dialog, DialogActions, DialogContent, DialogTitle, Stack, TextField } from "@mui/material";
import api from "../../services/api";
import { useState } from "react";
export default function DialogCadastrar(props){
    const [mensagem, setMensagem] = useState("")
    async function cadastrar(fromData){
        let usuario = {
            username:fromData.get("username"),
            password:fromData.get("password")
        }
        try {
            setMensagem("")
            await api.post("/users",usuario)
            props.onFechar()
            
        } catch (error) {
            setMensagem(error.response?.data?.mensagem || "Nao foi possivel cadastrar o usuario.")
        }
        
    }
    return <Dialog open={props.open} fullWidth onClose={props.onCancelar}>
        <DialogTitle>Cadastrar novo usuario</DialogTitle>
        <form action={cadastrar}>
            <DialogContent>
                <Stack spacing={2}>
                    <TextField label="Usuario" name="username" required />
                    <TextField label="Senha" name="password" type="password" required />
                    {mensagem&&<Alert severity="error">{mensagem}</Alert>}
                </Stack>
            </DialogContent>
            <DialogActions>
                <Button type="button" onClick={props.onCancelar}>Cancelar</Button>
                <Button type="submit" >Confirmar</Button>
            </DialogActions>
        </form>
    </Dialog>
}