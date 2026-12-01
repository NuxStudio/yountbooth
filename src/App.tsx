import { Route, Routes } from 'react-router-dom'
import Layout from '@/components/layout/Layout'
import Home from '@/pages/Home/Home'
import NotFound from '@/pages/NotFound'
import TemplateGallery from '@/pages/TemplateGallery/TemplateGallery'
import RealtimeBooth from '@/pages/RealtimeBooth/RealtimeBooth'
import PhotoEditor from '@/pages/PhotoEditor/PhotoEditor'
import LDRBooth from '@/pages/LDRBooth/LDRBooth'
import CreateRoom from '@/pages/CreateRoom/CreateRoom'
import JoinRoom from '@/pages/JoinRoom/JoinRoom'
import RoomStudio from '@/pages/RoomStudio/RoomStudio'
import MyGallery from '@/pages/MyGallery/MyGallery'
import About from '@/pages/About/About'

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="real-time" element={<RealtimeBooth />} />
        <Route path="ldr" element={<LDRBooth />} />
        <Route path="ldr/create" element={<CreateRoom />} />
        <Route path="ldr/join/:code" element={<JoinRoom />} />
        <Route path="ldr/room/:code" element={<RoomStudio />} />
        <Route path="templates" element={<TemplateGallery />} />
        <Route path="editor" element={<PhotoEditor />} />
        <Route path="gallery" element={<MyGallery />} />
        <Route path="about" element={<About />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}
