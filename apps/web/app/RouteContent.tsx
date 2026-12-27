'use client';
import {createContext,useContext,type ReactNode} from 'react';
export const RouteContentContext=createContext<ReactNode>(null);
export function RouteContent(){return <>{useContext(RouteContentContext)}</>;}
