// A server-only worker core. Inject authenticated database adapters at deployment.
// credit returns true for a new credit, false for an already completed comment id,
// and throws on uncertain results. The ledger uses a global unique comment source.
export async function deliverCommentCredits(jobs,{findRewardsUser,credit,markDelivered}) {
 const results=[];
 for(const {commentId,authorAccount} of jobs) {
  try {
   const user=await findRewardsUser(authorAccount);
   if(!user) { results.push({commentId,state:'unmapped'}); continue; }
   const credited=await credit(user,commentId);
   if(typeof credited!=='boolean') throw new Error('unknown credit result');
   await markDelivered(commentId);
   results.push({commentId,state:'delivered'});
  } catch {
   results.push({commentId,state:'pending'});
  }
 }
 return results;
}
