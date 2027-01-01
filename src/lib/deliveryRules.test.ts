import {describe,it,expect} from 'vitest';
import {temperatureAlert,canAdvance,receiptAllowed,validRatings,qrMatches,coldChainRate} from './deliveryRules';
describe('Réception et transport',()=>{
 it('évalue six critères après livraison',()=>{expect(validRatings([5,4,3,4,5,4])).toBe(true);expect(validRatings([5,4])).toBe(false);expect(validRatings([5,4,0,4,5,4])).toBe(false);});
 it('détecte les dépassements des seuils configurés',()=>{expect(temperatureAlert(5,0,4)).toBe(true);expect(temperatureAlert(4,0,4)).toBe(false);expect(temperatureAlert(-1,0,4)).toBe(true);});
 it('horodate les étapes dans leur ordre',()=>{expect(canAdvance('acceptee','ramassee')).toBe(true);expect(canAdvance('acceptee','remise')).toBe(false);});
 it('réserve la confirmation au client après livraison une seule fois',()=>{expect(receiptAllowed({buyerId:'10',status:'livree'},'10')).toBe(true);expect(receiptAllowed({buyerId:'10',status:'expediee'},'10')).toBe(false);expect(receiptAllowed({buyerId:'10',status:'livree'},'11')).toBe(false);expect(receiptAllowed({buyerId:'10',status:'livree',receipt:{}},'10')).toBe(false);});
 it('rejette le QR d’une autre commande',()=>{expect(qrMatches('HALIEUTIQUE:RECEPTION:o1:abc','o1','abc')).toBe(true);expect(qrMatches('HALIEUTIQUE:RECEPTION:o2:abc','o1','abc')).toBe(false);});
 it('calcule le respect du froid sur les relevés réels',()=>{expect(coldChainRate([{minTemp:0,maxTemp:4,temperatures:[{value:2,at:'2026-01-01',source:'manuel'},{value:7,at:'2026-01-01',source:'manuel'}]}])).toBe(50);expect(coldChainRate([{minTemp:0,maxTemp:4,temperatures:[]}])).toBeNull();});
});
