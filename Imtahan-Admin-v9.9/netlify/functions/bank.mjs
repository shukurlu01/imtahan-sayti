import {getStore} from '@netlify/blobs'
import {handle} from '../../lib/api.mjs'
export default async function handler(request){
  return handle(request,getStore({name:'sinaq',consistency:'strong'}),process.env.SHEETS_SECRET)
}
