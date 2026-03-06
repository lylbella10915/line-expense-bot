function parseExpense(text){

  const results=[];

  const regex=/([^\d]+)(\d+)/g;

  let match;

  while((match=regex.exec(text))!==null){

    results.push({
      name:match[1],
      amount:Number(match[2])
    });

  }

  return results;

}

module.exports={parseExpense};