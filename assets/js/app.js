const cl=console.log;

const postForm=document.getElementById('postForm')
const titleControl=document.getElementById('title')
const bodyControl=document.getElementById('body')
const userIdControl=document.getElementById('userId')
const addBtn=document.getElementById('addBtn')
const updateBtn=document.getElementById('updateBtn')
const postContainer=document.getElementById('postContainer')
const spinner=document.getElementById('spinner')


let BASE_URL=`https://jsonplaceholder.typicode.com`
let POST_URL=`${BASE_URL}/posts`

function snackBar(msg,i){
    Swal.fire({
        title:msg,
        icon:i,
        timer:3000
    })
}

function tooltips(){
    $('[data-toggle="tooltip"]').tooltip()
}

function makeApiCall(methodName,api_url,body=null,successCb,errorCb){

    spinner.classList.remove('d-none')

    let xhr=new XMLHttpRequest()

    xhr.open(methodName,api_url)

    xhr.setRequestHeader(
        'Content-Type',
        'application/json;charset=UTF-8'
    )

    xhr.send(body?JSON.stringify(body):null)

    xhr.onload=function(){
        if(xhr.status>=200 && xhr.status<=299){
            let res=JSON.parse(xhr.response)
            if(methodName==='GET' && Array.isArray(res)){
                successCb(res.reverse())
            }else if(methodName==='POST'){
                    successCb(body,res.id)
            }else if(methodName==='GET' || methodName==='PATCH' || methodName==='PUT'){
                successCb(res)
            }
            else{
                successCb()
            }
        }else{
            errorCb('Something went wrong','error')
        }
        spinner.classList.add('d-none')
    }

    xhr.onerror=function(){
        spinner.classList.add('d-none')
        errorCb(xhr.response)
        
    }
}

function createPosts(arr){
    let res=''
    arr.forEach(p=>{
        res +=`<div class="col-md-3 mb-3" id="${p.id}">
                <div class="card h-100">
                    <div class="card-header"  data-toggle="tooltip" data-placement="top" title="${p.title}">
                        <h3>${p.title}</h3>
                    </div>
                    <div class="card-body">
                            <p>${p.body}</p>
                    </div>
                    <div class="card-footer d-flex justify-content-between">
                            <i class="fa-solid fa-pen-to-square fa-2x text-primary "
                            onclick="onEdit(this)"
                            data-toggle="tooltip" data-placement="top" title="Edit Post"></i>
                            <i class="fa-solid fa-trash-can fa-2x text-danger "
                            onclick="onDelete(this)"
                            data-toggle="tooltip" data-placement="top" title="Delete Post"></i>    
                    </div>
                </div>
            </div>`

    })
    postContainer.innerHTML=res;
    tooltips()
}

makeApiCall('GET',POST_URL,null,createPosts,snackBar)

function onSubmitPost(ele){
    ele.preventDefault()

    let new_post={
        title:titleControl.value,
        body:bodyControl.value,
        userId:userIdControl.value
    }

    makeApiCall('POST',POST_URL,new_post,createNewPost,snackBar)
}

function createNewPost(res,id){
    let col=document.createElement('div')
    col.className='col-md-3 mb-3'
    col.id=id;
    col.innerHTML=` <div class="card h-100">
                    <div class="card-header"  data-toggle="tooltip" data-placement="top" title="${res.title}">
                        <h3>${res.title}</h3>
                    </div>
                    <div class="card-body">
                            <p>${res.body}</p>
                    </div>
                    <div class="card-footer d-flex justify-content-between">
                            <i class="fa-solid fa-pen-to-square fa-2x text-primary "
                            onclick="onEdit(this)"
                            data-toggle="tooltip" data-placement="top" title="Edit Post"></i>
                            <i class="fa-solid fa-trash-can fa-2x text-danger "
                            onclick="onDelete(this)"
                            data-toggle="tooltip" data-placement="top" title="Delete Post"></i>    
                    </div>
                </div>`

            postContainer.prepend(col);
            tooltips()
            postForm.reset()
            snackBar(`New Post with Id ${col.id} Created..`,'success')
}

function onEdit(ele){
    let EDIT_ID=ele.closest('.col-md-3').id

    localStorage.setItem('EDIT_ID',EDIT_ID)
    let EDIT_URL=`${BASE_URL}/posts/${EDIT_ID}`


    makeApiCall('GET',EDIT_URL,null,editCb,snackBar)
}
function editCb(res){
    
    titleControl.value=res.title;
    bodyControl.value=res.body;
    userIdControl.value=res.userId;
    
    postForm.scrollIntoView({
        behavior:"smooth",
        block:'center'
    })
    addBtn.classList.add('d-none')
    updateBtn.classList.remove('d-none')

}

function onUpdate(){
    let Update_id=localStorage.getItem('EDIT_ID');
    let update_url=`${BASE_URL}/posts/${Update_id}`
    let Update_Post={
        title:titleControl.value,
        body:bodyControl.value,
        userId:userIdControl.value,
        id:Update_id
    }

    makeApiCall('PATCH',update_url,Update_Post,updateCb,snackBar)

}

function updateCb(res){
    let col=document.getElementById(res.id)
    col.querySelector('.card-header h3').innerHTML=res.title;
    col.querySelector('.card-body p').innerHTML=res.body;

    let header=col.querySelector('.card-header');
    header.setAttribute('title',res.title);
    $(header).tooltip('dispose');
    tooltips()
    col.classList.add('bg')
    col.scrollIntoView({
        behavior:'smooth',
        block:'center'
    })

    setTimeout(() => {
          col.classList.remove('bg')

    }, 3000);
    postForm.reset()
    addBtn.classList.remove('d-none')
    updateBtn.classList.add('d-none')

}

function onDelete(ele){

    Swal.fire({
  title: "Are you sure?",
  text: "You won't be able to revert this!",
  icon: "warning",
  showCancelButton: true,
  confirmButtonColor: "#3085d6",
  cancelButtonColor: "#d33",
  confirmButtonText: "Yes, delete it!"
}).then((result) => {
  if (result.isConfirmed) {
        let REMOVE_ID=ele.closest('.col-md-3').id
        localStorage.setItem('REMOVE_ID',REMOVE_ID)
        let REMOVE_URL=`${BASE_URL}/posts/${REMOVE_ID}`
        makeApiCall('DELETE',REMOVE_URL,null,removeCb,snackBar)
  }
});
}

function removeCb(){
    let id=localStorage.getItem('REMOVE_ID')
    document.getElementById(id).remove()
    snackBar(`The Post with Id ${id} remove`,'success')
}
postForm.addEventListener('submit',onSubmitPost)
updateBtn.addEventListener('click',onUpdate)