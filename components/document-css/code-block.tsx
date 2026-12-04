import { CopyCodeButton } from "./copy-code-button";

type SupportedLanguage = "toml" | "javascript" | "typescript" | "json" | "css" | "html" | "plaintext";
type CodeBlockProps = { code: string; language?: SupportedLanguage; filename?: string; caption?: string };
type Token = { value: string; kind?: "section"|"key"|"string"|"comment"|"number"|"punctuation"|"keyword" };
const tokenColor: Record<NonNullable<Token["kind"]>,string> = {
  section:"vd-token-section",key:"vd-token-key",string:"vd-token-string",
  comment:"vd-token-comment",number:"vd-token-number",punctuation:"vd-token-punctuation",keyword:"vd-token-keyword",
};

function tomlLine(line:string):Token[] {
  const comment = line.match(/^(\s*#.*)$/);
  if(comment) return [{value:line,kind:"comment"}];
  if(/^\s*\[\[?[^\]]+\]\]?\s*(#.*)?$/.test(line)) return [{value:line,kind:"section"}];
  const assignment=line.match(/^(\s*[\w.-]+\s*)(=)(.*)$/);
  if(!assignment) return [{value:line}];
  const result:Token[]=[{value:assignment[1],kind:"key"},{value:assignment[2],kind:"punctuation"}];
  const value=assignment[3];
  const parts=value.match(/("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|#[^\n]*|\b(?:true|false)\b|\b\d+(?:\.\d+)?\b|[\[\]{}=,]|[^"'#[\]{},=\d]+|\d+|.)/g)??[value];
  for(const part of parts){
    const kind:Token["kind"]=part.startsWith("#")?"comment":/^(?:"|'|\b(?:true|false)\b)/.test(part)?"string":/^\d/.test(part)?"number":/^[\[\]{}=,]$/.test(part)?"punctuation":undefined;
    result.push({value:part,kind});
  }
  return result;
}
function genericLine(line:string,language:SupportedLanguage):Token[]{
  if(language==="plaintext")return [{value:line}];
  const regex=/(\/\/.*$|\/\*.*?\*\/|#[^\n]*$|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`|\b(?:const|let|var|function|export|import|from|return|async|await|if|else|type|interface|true|false|null)\b|\b\d+(?:\.\d+)?\b|[{}()[\];,:=<>])/g;
  const result:Token[]=[];let pos=0;let match:RegExpExecArray|null;
  while((match=regex.exec(line))!==null){
    if(match.index>pos) result.push({value:line.slice(pos,match.index)});
    const value=match[0];
    const kind:Token["kind"]=value.startsWith("//")||value.startsWith("/*")||value.startsWith("#")?"comment":/^[\x22\x27`]/.test(value)?"string":/^\d/.test(value)?"number":/^[A-Za-z]/.test(value)?"keyword":"punctuation";
    result.push({value,kind});pos=regex.lastIndex;
  }
  if(pos<line.length) result.push({value:line.slice(pos)});
  return result.length?result:[{value:line}];
}
/** Server-rendered, plain-text-safe syntax tokens. Never inserts code as HTML. */
export function CodeBlock({code,language="plaintext",filename,caption}:CodeBlockProps){
  const lines=code.replace(/\r\n?/g,"\n").split("\n");
  const id=filename??language.toUpperCase();
  return <figure className="vd-code-block">
    <div className="vd-code-block__header"><span>{id}</span><CopyCodeButton code={code}/></div>
    <pre tabIndex={0} aria-label={`Kodeeksempel i ${language}`}><code className={`language-${language}`}>{lines.map((line,lineNo)=><span key={lineNo} className="vd-code-line">{(language==="toml"?tomlLine(line):genericLine(line,language)).map((t,index)=><span key={index} className={t.kind?tokenColor[t.kind]:undefined}>{t.value}</span>)}{lineNo<lines.length-1?"\n":null}</span>)}</code></pre>
    {caption?<figcaption className="vd-document__caption">{caption}</figcaption>:null}
  </figure>;
}
