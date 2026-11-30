export function InsightsBrand({ companyName, color }: { companyName: string; color?: string }) {
  return <div style={{display:"flex", flexDirection:"column", alignItems:"center", gap:4, textAlign:"center", maxWidth:"100%"}}>
    {color && /^#[0-9a-fA-F]{6}$/.test(color) ? <span aria-hidden="true" style={{width:96,height:96,display:"block",backgroundColor:color,mask:"url(/insights-mark.svg) center / contain no-repeat",WebkitMask:"url(/insights-mark.svg) center / contain no-repeat"}} /> : <img src="/insights-mark.svg" width={96} height={96} alt="" aria-hidden="true" />}
    <span style={{fontSize:"0.75rem", letterSpacing:"0.22em", textTransform:"uppercase", overflowWrap:"anywhere", maxWidth:"100%"}}>{companyName}</span>
    <strong style={{fontSize:"1.75rem", lineHeight:1.1}}>Insights</strong>
    <small style={{opacity:0.75, fontSize:"0.7rem"}}>Powered by Vedoy Growth</small>
  </div>;
}
