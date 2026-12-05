import { codeToTokens } from "shiki";
import { CopyCodeButton } from "./copy-code-button";

/** Code is always rendered as React text nodes, never injected as HTML. */
export type DocumentCodeLanguage = "toml" | "javascript" | "typescript" | "json" | "css" | "html" | "bash" | "python" | "sql" | "markdown" | "plaintext";
type CodeBlockProps = {code:string;language?:DocumentCodeLanguage;filename?:string;caption?:string};

export async function CodeBlock({code,language="plaintext",filename,caption}:CodeBlockProps) {
  const {tokens}=await codeToTokens(code,{
    lang:language,
    theme:"github-dark",
  });
  return <figure className="vd-code-block">
    <div className="vd-code-block__header">
      <span>{filename ?? language.toUpperCase()}</span>
      <CopyCodeButton code={code}/>
    </div>
    <pre tabIndex={0} aria-label={`Kodeeksempel i ${language}`}><code className={`language-${language}`}>{
      tokens.map((line,i)=><span className="vd-code-line" key={i}>{
        line.map((token,j)=><span key={j} style={{color:token.color}}>{token.content}</span>)
      }{i<tokens.length-1?"\n":null}</span>)
    }</code></pre>
    {caption?<figcaption className="vd-document__caption">{caption}</figcaption>:null}
  </figure>;
}
