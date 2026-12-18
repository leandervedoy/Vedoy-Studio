export function ArticleJsonLd({title,description,url,datePublished,author,publisher,category,image}:{title:string;description:string;url:string;datePublished?:string;author?:string;publisher:string;category?:string;image?:string}){
 const data={"@context":"https://schema.org","@type":"Article",headline:title,description,mainEntityOfPage:{"@type":"WebPage","@id":url},url,...(datePublished?{datePublished}:{}),inLanguage:"nb-NO",...(author?{author:{"@type":author===publisher?"Organization":"Person",name:author}}:{}),publisher:{"@type":"Organization",name:publisher},...(category?{articleSection:category}:{}),...(image?{image:[image]}:{})};
 return <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(data).replace(/</g,"\\u003c")}}/>;
}
