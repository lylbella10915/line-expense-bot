const express = require('express');
const line = require('@line/bot-sdk');
const { parseExpense } = require('./parser');

const config = {
  channelAccessToken: process.env.LINE_CHANNEL_ACCESS_TOKEN,
  channelSecret: process.env.LINE_CHANNEL_SECRET
};

const app = express();
const client = new line.Client(config);

const userBooks = new Map();

app.post('/webhook', line.middleware(config), async (req, res) => {

  for (const event of req.body.events) {

    if (event.type !== 'message' || event.message.type !== 'text') continue;

    const userId = event.source.userId;
    const text = event.message.text;

    if (!userBooks.has(userId)) {
      userBooks.set(userId, []);
    }

    const book = userBooks.get(userId);

    if (text === "查詢") {

      let total = book.reduce((s,i)=>s+i.amount,0);

      await client.replyMessage(event.replyToken,{
        type:'text',
        text:`目前共記錄 ${book.length} 筆\n總金額 $${total}`
      });

    } else {

      const items = parseExpense(text);

      if(items.length===0){

        await client.replyMessage(event.replyToken,{
          type:'text',
          text:'請輸入例如：早餐80'
        });

      }else{

        items.forEach(i=>book.push(i));

        let sum = items.reduce((s,i)=>s+i.amount,0);

        await client.replyMessage(event.replyToken,{
          type:'text',
          text:`已記錄 ${items.length} 筆，共 $${sum}`
        });

      }

    }

  }

  res.sendStatus(200);

});

const PORT = process.env.PORT || 3000;
app.listen(PORT, ()=>console.log("running"));