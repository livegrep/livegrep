var $ = require('jquery');
var _ = require('underscore');

function init() {
    $('#repos').selectpicker({
        actionsBox: true,
        selectedTextFormat: 'count > 4',
        countSelectedText: '({0} repositories)',
        noneSelectedText: '(all repositories)',
        liveSearch: true,
        width: '20em'
    });
    $('#repos').on('refreshed.bs.select', function () {
        var headers = $(this).parent().find('.dropdown-header');
        headers.css('cursor', 'pointer');
        headers.on('click', function (event) {
            event.stopPropagation();
            var optgroup = $('#repos optgroup[label="' + $(this).text() + '"]')
            var allSelected = !optgroup.children('option:not(:selected)').length;
            optgroup.children().prop('selected', !allSelected);
            $("#repos").selectpicker('refresh').trigger("change");
        });
    });
    $(window).on('keyup', '.bootstrap-select .bs-searchbox input', function(event) {
        var keycode = (event.keyCode ? event.keyCode : event.which);
        if(keycode == '13'){
            $(this).val("");
            $("#repos").selectpicker('refresh');
        }
    });
    $(window).keyup(function (keyevent) {
        var code = (keyevent.keyCode ? keyevent.keyCode : keyevent.which);
        if (code == 9 && $('.bootstrap-select button:focus').length) {
            $("#repos").selectpicker('toggle');
            $('.bootstrap-select .bs-searchbox input').focus();
        }
    });
}

function escapeHtml(str) {
    return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function updateOptions(newOptions) {
    // Skip update if the options are the same, to avoid losing selected state.
    var currentOptions = [];
    $('#repos').find('option').each(function(){
        currentOptions.push($(this).attr('value'));
    });
    // Nested paths can sort between two repositories in the same group.
    // Compare the options in display order so a refresh keeps the selection.
    var groups = Object.create(null);
    newOptions.slice().sort().forEach(function (value) {
        var group = value.slice(0, value.lastIndexOf('/') + 1);
        if (!groups[group]) {
            groups[group] = [];
        }
        groups[group].push(value);
    });
    var labels = Object.keys(groups);
    var ordered = [];
    labels.forEach(function (group) {
        groups[group].forEach(function (value) { ordered.push(value); });
    });
    if (_.isEqual(currentOptions, ordered)) {
        return;
    }

    // Build HTML string in one pass instead of creating DOM elements individually.
    var html = '';
    labels.forEach(function (group) {
        if (group) {
            html += '<optgroup label="' + escapeHtml(group) + '">';
        }
        groups[group].forEach(function (value) {
            var option = value.slice(group.length);
            html += '<option value="' + escapeHtml(value) + '">' + escapeHtml(option) + '</option>';
        });
        if (group) {
            html += '</optgroup>';
        }
    });

    $('#repos').html(html);
    $('#repos').selectpicker('refresh');
}

function updateSelected(newSelected) {
    $('#repos').selectpicker('val', newSelected);
}

module.exports = {
    init: init,
    updateOptions: updateOptions,
    updateSelected: updateSelected
}
