// console.log( 'registering datatable data-dictionary-modal');

this.ckan.module('data-dictionary-modal', function (jQuery) {

  return {
    initialize: function () {
      // console.log('Data Dictionary Modal DataTable Init');
      /*
      var datadict = jQuery('#data-dictionary-modal').DataTable({ 
        paging: false,
        scrollX: true,
        scrollY: "",
        scrollCollapse: true,
        searching: false,
        info: false
          
      });
      */

    }

  }

});

$('button[data-bs-toggle="modal"]').on('click', function (e) {
  // console.log( 'Modal Open' );
    // Automatically find and adjust any DataTable inside the newly visible modal
    $.fn.dataTable.tables({ visible: true, api: true }).columns.adjust();

});
