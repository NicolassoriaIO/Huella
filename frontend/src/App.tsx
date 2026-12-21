import { BrowserRouter, Route, Routes } from "react-router";
import { Layout } from "./componentes/Layout";
import { RutaAdmin } from "./componentes/RutaAdmin";
import { RutaProtegida } from "./componentes/RutaProtegida";
import { SesionProvider } from "./contexto/SesionProvider";
import { AdminRefugios } from "./paginas/AdminRefugios";
import { Catalogo } from "./paginas/Catalogo";
import { FichaAnimal } from "./paginas/FichaAnimal";
import { Inicio } from "./paginas/Inicio";
import { Login } from "./paginas/Login";
import { NoEncontrada } from "./paginas/NoEncontrada";
import { PanelAnimales } from "./paginas/PanelAnimales";
import { PanelSolicitudes } from "./paginas/PanelSolicitudes";
import { RegistroRefugio } from "./paginas/RegistroRefugio";
import { Solicitud } from "./paginas/Solicitud";

function App() {
  return (
    <BrowserRouter>
      <SesionProvider>
        <Routes>
          <Route element={<Layout />}>
            <Route path="/" element={<Inicio />} />
            <Route path="/catalogo" element={<Catalogo />} />
            <Route path="/animales/:id" element={<FichaAnimal />} />
            <Route
              path="/animales/:id/solicitud"
              element={<Solicitud />}
            />
            <Route path="/login" element={<Login />} />
            <Route
              path="/registro-refugio"
              element={<RegistroRefugio />}
            />

            <Route element={<RutaProtegida />}>
              <Route path="/panel/animales" element={<PanelAnimales />} />
              <Route
                path="/panel/solicitudes"
                element={<PanelSolicitudes />}
              />
            </Route>

            <Route element={<RutaAdmin />}>
              <Route path="/admin/refugios" element={<AdminRefugios />} />
            </Route>

            <Route path="*" element={<NoEncontrada />} />
          </Route>
        </Routes>
      </SesionProvider>
    </BrowserRouter>
  );
}

export default App;
