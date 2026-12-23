import Typography from "@mui/material/Typography";
import Container from "@mui/material/Container";
import Stack from "@mui/material/Stack";
import GoogleLoginButton from "./google-login-button";

export default function LoginPage() {
    return (
        <Container component="main" maxWidth="sm" sx={{ py: 4 }}>
            <Stack spacing={3}>
                <Typography variant="h4" component="h1">
                    Iniciar sesión
                </Typography>
                <Typography sx={{ color: "text.secondary" }}>
                    Entrá con tu cuenta de Google para ver tus pedidos.
                </Typography>

                <GoogleLoginButton />
            </Stack>
        </Container>
    )
}
