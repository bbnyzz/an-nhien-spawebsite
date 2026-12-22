import React from 'react'
export function Picture({src,...props}:React.ImgHTMLAttributes<HTMLImageElement>){
 const bundled=(window as any).spaMedia
 const url=bundled?.[src!] || (bundled&&src?.startsWith('http')?undefined:src)
 return <img {...props} src={url}/>
}
