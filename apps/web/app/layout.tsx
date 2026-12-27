import './style.css';
import GamePetShell from './GamePetShell';
import type {ReactNode} from 'react';
export const metadata={title:'GamePet · Ton compagnon partout',description:'Adopte, joue et collectionne tes compagnons.'};
export default function Layout({children}:{children:ReactNode}){return <html lang="fr"><body><GamePetShell>{children}</GamePetShell></body></html>;}
