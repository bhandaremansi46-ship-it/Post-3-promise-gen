
const titlecontrol = document.getElementById('title')
const bodycontrol = document.getElementById('body')
const postform = document.getElementById('postform')
const userIdcontrol = document.getElementById('userId')
const addpostbtn = document.getElementById('addpostbtn')
const updatepostbtn = document.getElementById('updatepostbtn')
const postcontainer = document.getElementById('postcontainer')
const spinner = document.getElementById('spinner')
const cl=console.log


let postArr=[]
let base_url ='https://post-gen-promise-default-rtdb.asia-southeast1.firebasedatabase.app/'
let post_url = `${base_url}/posts.json`

function Snackbar(msg,icon){
    Swal.fire({
        title:msg,
        icon : icon,
        timer : 3000
    })
}

function createpostcard(arr){
 
    let result =''
    arr.forEach(p=>{
        result += `
        <div class="col-md-3 mb-3" id="${p.id}">
                <div class="card text-white bg-primary mb-3 h-100"  style="max-width: 18rem;">
                    <div class="card-header">
                        <h4>${p.title}</h4>
                    </div>
                    <div class="card-body">
                        <p>${p.body}</p>
                    </div>
                    <div class="card-footer d-flex justify-content-between">
                        <button class="btn  btn-sm btn-warning" onclick="onedit('${p.id}')">Edit </button>
                         <button class="btn  btn-sm btn-danger" onclick="onremove('${p.id}')">Remove</button>
                    </div>
                </div>
            </div>
        </div>
        `
    })
    postcontainer.innerHTML=result
    
}

function makeapicall(methodName,api_url,body=null){
    spinner.classList.remove('d-none')
    return new Promise((resolve,reject)=>{
        let xhr = new XMLHttpRequest()
        xhr.open(methodName,api_url,true)
        xhr.send(body ? JSON.stringify(body) : null)
        xhr.onload = function(){
            if(xhr.status >= 200 && xhr.status <= 299){
                let res = JSON.parse(xhr.response)
                resolve(res)
            }else{
                reject(xhr)
            }
        }

       

        xhr.onerror = function(){
            reject(xhr)
                spinner.classList.add('d-none')
        }
    })
}

function fetchPost(){
    makeapicall('GET',post_url)
    .then(data=>{
        for(const key in data){
            data[key].id=key
            postArr.unshift(data[key])
        }
        createpostcard(postArr)
        
    })
    .catch(err=>{
        Snackbar(err)
    })
    .finally(()=>{
        spinner.classList.add('d-none')
        
    })
}
fetchPost()


function onsubmit(eve){
    eve.preventDefault()
    let new_obj={
        title:titlecontrol.value,
        body:bodycontrol.value,
        userId:userIdcontrol.value
    }
  
    makeapicall('POST',post_url,new_obj)
    .then(res=>{
       
        new_obj.id = res.name
        postArr.push(new_obj)
        createnewcard(new_obj)
        postform.reset()
         Snackbar(`The Post with ${res.name} is Added Successfully`, 'success')
    })
    .catch(err=>{
        Snackbar(err)
    })
    .finally(()=>{
        spinner.classList.add('d-none')
    })
}


function createnewcard(obj){
    let col=document.createElement('div')
    col.className=('col-md-3 mb-3')
    col.id=obj.name
    col.innerHTML=`
    <div class="card text-white bg-primary mb-3 h-100"  style="max-width: 18rem;">
                    <div class="card-header">
                        <h4>${obj.title}</h4>
                    </div>
                    <div class="card-body">
                        <p>${obj.body}</p>
                    </div>
                    <div class="card-footer d-flex justify-content-between">
                        <button class="btn  btn-sm btn-warning" onclick="onedit('${obj.id}')">Edit </button>
                         <button class="btn  btn-sm btn-danger" onclick="onremove('${obj.id}')">Remove</button>
                    </div>
                </div>
            </div>
    
    
    `
postcontainer.prepend(col)
postform.reset()

}

function onremove(id){
    let remove_id = id
    
    let remove_url= `${base_url}/posts/${remove_id}.json`
     Swal.fire({
  title: "Are you sure?",
  text: "You won't be able to revert this!",
  icon: "warning",
  showCancelButton: true,
  confirmButtonColor: "#3085d6",
  cancelButtonColor: "#d33",
  confirmButtonText: "Yes, delete it!"
}).then((result)=>{
 if(result.isConfirmed){
     makeapicall('DELETE',remove_url)
 .then(res=>{
         let card=document.getElementById(remove_id)
         if(card){
            card.remove()
         }
         Snackbar(`The Post with ${remove_id}  is Deleted Successfully`, 'success')
    })
    .catch(err=>{
          Snackbar(err)
    })
    .finally(()=>{
        spinner.classList.add('d-none')
    })
 }
})
   
}

function onedit(id){
    let edit_id = id
    localStorage.setItem('edit_id',edit_id)
    let edit_url=`${base_url}/posts/${edit_id}.json`
    makeapicall('GET',edit_url)
    .then(res=>{
         
      titlecontrol.value=res.title
      bodycontrol.value=res.body
      userIdcontrol.value=res.userId
      addpostbtn.classList.add('d-none')
      updatepostbtn.classList.remove('d-none')
      
    })
    .catch(err=>{
        Snackbar(err)
    })
    .finally(()=>{
        spinner.classList.add('d-none')
    })

}

function onupdate(edit_id){
    let update_id=localStorage.getItem('edit_id',edit_id)
    let update_url=`${base_url}/posts/${update_id}.json`
    let update_obj={
        title:titlecontrol.value,
        body:bodycontrol.value,
        userId:userIdcontrol.value,
        id:update_id
    }
    
    makeapicall('PATCH',update_url,update_obj)
    .then(res=>{
        postform.reset()
        let card=document.getElementById(update_id)
       
           card.querySelector('.card-header h4').innerHTML=update_obj.title
           card.querySelector('.card-body p').innerHTML=update_obj.body
             Snackbar(`The Post with ${update_id} is  Updated Successfully`, 'success')
        addpostbtn.classList.remove('d-none')
        updatepostbtn.classList.add('d-none')

        
    })
    .catch(err=>{
        Snackbar(err)
    })
    .finally(()=>{
        spinner.classList.add('d-none')
    })
}
postform.addEventListener('submit',onsubmit)
updatepostbtn.addEventListener('click',onupdate)