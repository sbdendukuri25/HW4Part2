/*
  ==============================================================
  HW4 Part 2 - Live Table + Sliders + Tabs
  Author: Sri Bhargava Dendukuri
   Email: SriBhargava_Dendukuri@student.uml.edu
  Course: COMP 4610 - GUI Programming I
  Functionality Summary:
    • Same validation rules as Part 1 (min/max -50 to 50)
    • jQuery UI sliders linked to input fields
    • Live auto-build table — no button required
    • Save any table as its own tab
    • Tabs can be removed individually or in groups
  External Libraries Used:
    jQuery:                 https://jquery.com/
    jQuery Validation:      https://jqueryvalidation.org/
    jQuery UI (slider/tabs):https://jqueryui.com/

  Notes for Grader:
    - Table updates continuously and smoothly while sliding or typing
    - Saved tables remain static even after input changes
    - UI remains responsive under valid range constraints
  ==============================================================
*/


$(function() {

  const LIMIT = 50;
  const SAFE = 15000;
  let tabCount = 1;

  $("#tabs").tabs();

  //------------------------------------------
  // VALIDATION (same engine as Part 1)
  //------------------------------------------
  $("#hw4-form").validate({
    rules:{
      hStart:{required:true, number:true, min:-LIMIT, max:LIMIT},
      hEnd:{required:true, number:true, min:-LIMIT, max:LIMIT},
      vStart:{required:true, number:true, min:-LIMIT, max:LIMIT},
      vEnd:{required:true, number:true, min:-LIMIT, max:LIMIT}
    },
    submitHandler:updateLiveTable // not used directly, but required
  });

  //------------------------------------------
  // SLIDERS (two-way bind)
  //------------------------------------------
  setupSlider("hStart");
  setupSlider("hEnd");
  setupSlider("vStart");
  setupSlider("vEnd");

  function setupSlider(id){
    $("#"+id+"Slider").slider({
      min:-LIMIT, max:LIMIT,
      slide:(e,ui)=> syncInput(id,ui.value),
      change:(e,ui)=> syncInput(id,ui.value)
    });
    $("#"+id).on("input",()=> {
      $("#"+id+"Slider").slider("value", $("#"+id).val());
      updateLiveTable();
    });
  }

  function syncInput(id,val){
    $("#"+id).val(val);
    updateLiveTable();
  }

  //------------------------------------------
  // LIVE TABLE GENERATION
  //------------------------------------------
  function updateLiveTable(){
    if(!$("#hw4-form").valid()) return;

    let A=parseInt($("#hStart").val()),
        B=parseInt($("#hEnd").val()),
        C=parseInt($("#vStart").val()),
        D=parseInt($("#vEnd").val());

    let hs=Math.min(A,B), he=Math.max(A,B),
        vs=Math.min(C,D), ve=Math.max(C,D);

    let rows=ve-vs+1, cols=he-hs+1;
    if(rows*cols > SAFE) return; // safety

    buildTable("#preview",hs,he,vs,ve);
  }

  //------------------------------------------
  // SAVE TABLE AS TAB
  //------------------------------------------
  $("#saveTab").click(function(){

    if(!$("#hw4-form").valid()) return;

    let hs=parseInt($("#hStart").val()),
        he=parseInt($("#hEnd").val()),
        vs=parseInt($("#vStart").val()),
        ve=parseInt($("#vEnd").val());

    let label = `[${hs}…${he}] × [${vs}…${ve}]`;
    tabCount++;

    // create tab header
    $("#tabs ul").append(`<li><a href="#tab-${tabCount}">${label}</a></li>`);
    $("#tabs").append(`<div id="tab-${tabCount}"><table id="t${tabCount}"><thead></thead><tbody></tbody></table></div>`);
    $("#tabs").tabs("refresh");

    // copy preview into new tab
    buildTable(`#t${tabCount}`,hs,he,vs,ve);
    $("#tabs").tabs("option","active", $("#tabs ul li").length-1);

    $("#tabList").append(`<label><input type="checkbox" data-tab="tab-${tabCount}"> ${label}</label><br>`);
  });

  //------------------------------------------
  // DELETE ACTIVE TAB
  //------------------------------------------
  $("#deleteActive").click(function(){
    let active = $("#tabs").tabs("option","active");
    if(active===0) return; // cannot delete generator tab

    let panel = $("#tabs ul li a").eq(active).attr("href"); // "#tab-x"
    removeTab(panel.substring(1));
  });

  //------------------------------------------
  // DELETE MULTIPLE CHECKED TABS
  //------------------------------------------
  $("#deleteMarked").click(function(){
    $("#tabList input:checked").each(function(){
      removeTab($(this).data("tab"));
    });
  });

  function removeTab(id){
    $(`#${id}`).remove();
    $("#tabs ul li a[href='#"+id+"']").parent().remove();
    $("#tabList input[data-tab='"+id+"']").parent().remove();
    $("#tabs").tabs("refresh");
  }

  //------------------------------------------
  // Default values
  //------------------------------------------
  $("#hStart").val(-5); $("#hStartSlider").slider("value",-5);
  $("#hEnd").val(5);     $("#hEndSlider").slider("value",5);
  $("#vStart").val(-5);  $("#vStartSlider").slider("value",-5);
  $("#vEnd").val(5);     $("#vEndSlider").slider("value",5);
  updateLiveTable();
});


// -------------------------------------------
// SHARED TABLE BUILDER (same layout as HW3)
// -------------------------------------------
function buildTable(selector,hs,he,vs,ve){
  const thead = $(`${selector} thead`).empty();
  const tbody = $(`${selector} tbody`).empty();

  // header row
  let head="<tr><th class='corner'>×</th>";
  for(let h=hs;h<=he;h++) head+=`<th>${h}</th>`;
  thead.append(head+"</tr>");

  // rows
  for(let v=vs;v<=ve;v++){
    let row=`<tr><th>${v}</th>`;
    for(let h=hs;h<=he;h++) row+=`<td>${h*v}</td>`;
    tbody.append(row+"</tr>");
  }
}
