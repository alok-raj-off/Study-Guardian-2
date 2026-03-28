// setting up the ham todo and wtch 
let dots = document.querySelector("#hambar")
let boxofham = document.querySelector(".smallCardForHam")

dots.addEventListener("click",()=>{
      boxofham.style.display = boxofham.style.display === "none" ? "block" : "none"
})
