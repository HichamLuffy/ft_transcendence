import { BrowserRouter, Link, Route, Routes } from "react-router-dom"
import Home from "./pages/example"


function App() {
  return (
    <BrowserRouter>
      <Link to={"/ex"}>
      see example
      </Link>
    <Routes>
      <Route path="/ex" element={<Home></Home>}>

      </Route>
    </Routes>
    </BrowserRouter>
    
  )
}

export default App
