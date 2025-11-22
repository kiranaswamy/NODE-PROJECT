let http = require('http');
let fs = require('fs')

let server = http.createServer((req,res)=>{
    console.log('server is started')

    if(req.url === '/'){
        fs.readFile('formValue.txt', (err, data) => {
            let messages = "";
            if (!err && data.length > 0) {
                messages = data.toString().split('\n').join('<br>');
            }

            res.setHeader('content-type','text/html');
            res.end(`
                <p>${messages}</p>

                <hr/>

                <form action='/message' method='POST'>
                    <label>Name:</label>
                    <input type='text' name='username'></input>
                    <button>Add</button>
                </form>
            `);
        });
    }
    
    else{
        if(req.url ==='/message' && req.method === 'POST'){
            res.setHeader('content-type','text/html');
            let dataChunks = [];

            req.on('data',(chunks)=>{
                dataChunks.push(chunks);
            });

            req.on('end',()=>{
                let combineBuffer = Buffer.concat(dataChunks);
                let value = combineBuffer.toString().split('=');
                console.log(value)

                const formValue  = value[1];

                fs.readFile('formValue.txt', (err, data) => {
                    let old = "";
                    if (!err && data.length > 0) {
                        old = data.toString();
                    }

                    let updatedData = formValue + "\n" + old;

                    fs.writeFile('formValue.txt', updatedData, (err)=>{
                        res.statusCode = 302;
                        res.setHeader('Location','/');
                        res.end();
                    });
                });
            })
        }
       
        else{
            if(req.url === '/read'){
                fs.readFile('formValue.txt',(err,data)=>{
                    console.log(data.toString())
                    res.end(`
                        <h1>${data.toString()}</h1>`)
                })
            }
        }
    }
})

let port = 3000;
server.listen(port,()=>{
    console.log('server is running')
})
