import app from "./app";

const PORT = 3333;

app.listen(PORT, () => {
    console.log(`Sercer running at http://localhost:${PORT}`);
})