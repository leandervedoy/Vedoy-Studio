export function InsightsBrand({ companyName, color, compact=false }: { companyName: string; color?: string; compact?:boolean }) {
 const size=compact?38:96;
 return <div style={{display:"flex",flexDirection:compact?"row":"column",alignItems:"center",gap:compact?10:4,textAlign:compact?"left":"center",maxWidth:"100%"}}>
 {color && /^#[0-9a-fA-F]{6}$/.test(color) ? <span aria-hidden="true" style={{width:size,height:size,flexShrink:0,display:"block",backgroundColor:color,mask:"url(/insights-mark.svg) center / contain no-repeat",WebkitMask:"url(/insights-mark.svg) center / contain no-repeat"}} /> : <img src="/insights-mark.svg" width={size} height={size} alt="" aria-hidden="true" style={{flexShrink:0}} />}
 <div style={{display:"flex",flexDirection:"column",minWidth:0,gap:2}}><span style={{fontSize:compact?"0.62rem":"0.75rem",letterSpacing:"0.15em",textTransform:"uppercase",overflowWrap:"anywhere"}}>{companyName}</span>
 <strong style={{fontSize:compact?"1.2rem":"1.75rem",lineHeight:1.1,letterSpacing:"-0.035em"}}>Insights</strong></div>
 {!compact&&<small style={{opacity:0.75,fontSize:"0.7rem"}}>Powered by Vedoy Growth</small>}
 </div>;
}
