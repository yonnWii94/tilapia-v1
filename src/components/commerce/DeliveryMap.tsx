import {useEffect,useRef} from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
export default function DeliveryMap({lat,lng}:{lat:number;lng:number}) {
 const node=useRef<HTMLDivElement>(null);
 useEffect(()=>{if(!node.current)return;const map=L.map(node.current).setView([lat,lng],14);L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{attribution:'© OpenStreetMap'}).addTo(map);L.circleMarker([lat,lng],{radius:10}).addTo(map).bindPopup('Dernière position du livreur').openPopup();setTimeout(()=>map.invalidateSize(),100);return()=>{map.remove();};},[lat,lng]);
 return <div ref={node} className="h-64 w-full rounded-lg border" aria-label="Position du livreur"/>;
}
