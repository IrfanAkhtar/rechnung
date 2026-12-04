
// Format date as DD.MM.YYYY
const billDate = new Date().toLocaleDateString('de-DE', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
});

    // Monatsnamen
const monthNames = [
"Januar", "Februar", "März", "April", "Mai", "Juni",
"Juli", "August", "September", "Oktober", "November", "Dezember"
];
    
var Params;
const Invoice = {

    addTitle : function() {

        const title = document.createElement("title");
        title.textContent = `Rechnung ${Params.RechnungsNr} - Ristorante Pizzeria La Planet`;
        document.head.appendChild(title);
    },
    addCustomerInfo : function(customer) {
        customer.innerHTML = `<p class="font-semibold text-gray-900">${Params.Customer}</p>
        <p>${Params.Address}</p>
        <p class='mt-0.5'>${Params.PlzOrt}</p>`;
    },
    updateBillingInfo : function() {
        const [day, month, year] = Params.Datum.split(".");

        const monthText = `${monthNames[parseInt(month, 10) - 1]} ${year}`;

        // Gesamtsumme is the Brutto amount (including 7% MwSt.)
        const brutto = parseFloat(Params.Gesamtsumme.replace(",", "."));

        // Calculate Netto from Brutto
        const netto = brutto / 1.07;  // (1 + taxRate / 100)

        // Calculate 7% MwSt. from Netto
        const tax = brutto - netto;
        // OR   const tax = netto * 0.07;

        // Format numbers in German style
        const formatDE = value =>
        value.toLocaleString("de-DE", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        });

        Object.assign(Params, {
            Month: monthText,
            Gesamtsumme: formatDE(brutto),
            Tax: formatDE(tax),
            netto: formatDE(netto)
        });

    },
    docorate : function(customer)
    {
        this.addTitle();
        this.addCustomerInfo(customer);
        this.updateBillingInfo();        
    }
}

const invoiceCounterStorageKey = "laPlanetInvoiceCounters";

function getInvoiceCounters() {
    const savedCounters = window.localStorage.getItem(invoiceCounterStorageKey);
    if (savedCounters === null) {
        return {};
    }

    const counters = JSON.parse(savedCounters);
    if (counters === null || typeof counters !== "object" || Array.isArray(counters)) {
        throw new Error("Der gespeicherte Rechnungsnummernstand ist ungültig.");
    }

    for (const [year, value] of Object.entries(counters)) {
        if (!/^\d{4}$/.test(year) || !Number.isSafeInteger(value) || value < 1) {
            throw new Error("Der gespeicherte Rechnungsnummernstand ist ungültig.");
        }
    }

    return counters;
}

function formatInvoiceNumber(year, sequence) {
    return `${year}-${String(sequence).padStart(4, "0")}`;
}

const Components = {

    //param controls 
     'inp_rechnNr' : document.getElementById('input_RechnNr'),
     'inp_RechnGesamt' : document.getElementById('input_RechnGesamt'),
        
    //report controls
     'customer'     : document.getElementById("Customer"), 
     'rechnDate'    : document.getElementById('RechnDatum'),
     'rechnNr'      : document.getElementById('RechnNr'),
     'rechnMonat'   : document.getElementById('RechnMonat'),
     'RechnBetrag1' : document.getElementById('RechnBetrag1'),
     'RechnBetrag2' : document.getElementById('RechnBetrag2'),
     'RechnTax'     : document.getElementById('RechnTax'),
     'RechnGesamt'  : document.getElementById('RechnGesamt'),
     //'btn_gen_invoice' : document.getElementById('gen_invoice'),
     'btn_gen_pdf_invoice' : document.getElementById('gen_pdf_invoice'),
     
    //continers
     'paramsPanel'    : document.getElementById("input_ParamBox"),
     'invoicePanel'   : document.getElementById("InvoiceToPrint"), 
     'attachEvents' : function ()
     {  
        //this.btn_gen_invoice.addEventListener('click', () => Components.showInvoicePanel())
        this.btn_gen_pdf_invoice.addEventListener('click', () => {
            if (Components.showInvoicePanel()) {
                window.print()
            }
        })
        console.log("Events attached")
     },
     'getParameters' : function(){
        Params = { 
            "Customer": "Gelenk und Sportklinik am Flughafen",
            "Address": "Brunshofstr. 2",
            "PlzOrt": "45470 Mülheim an der Ruhr",
            "Datum": billDate,
            "RechnungsNr": this.inp_rechnNr.value,
            "Gesamtsumme": this.inp_RechnGesamt.value //Bruttobetrag 
        }},
        'printParameters' : function() {
            this.rechnDate.innerHTML = Params.Datum 
            this.rechnNr.innerHTML =  Params.RechnungsNr
            this.rechnMonat.innerHTML = Params.Month 

            this.RechnBetrag1.innerHTML = Params.netto;
            this.RechnBetrag2.innerHTML = Params.netto;
            this.RechnTax.innerHTML = Params.Tax;
            this.RechnGesamt.innerHTML = Params.Gesamtsumme;
        },
        'showInvoicePanel': function () {
            if (!this.inp_RechnGesamt.checkValidity()) {
                this.inp_RechnGesamt.reportValidity();
                return false;
            }

            const invoiceNumber = this.inp_rechnNr.value.trim();
            const match = /^(\d{4})-(\d+)$/.exec(invoiceNumber);
            if (!match) {
                window.alert("Bitte geben Sie die Rechnungsnummer im Format YYYY-NNNN ein (z. B. 2026-0011).");
                return false;
            }

            const year = match[1];
            const sequence = Number(match[2]);
            if (!Number.isSafeInteger(sequence) || sequence < 1) {
                window.alert("Die laufende Rechnungsnummer muss eine positive Zahl sein.");
                return false;
            }

            try {
                const counters = getInvoiceCounters();
                const lastSequence = counters[year] || 0;
                if (lastSequence > 0 && sequence !== lastSequence + 1) {
                    window.alert(`Für ${year} ist die nächste Rechnungsnummer ${formatInvoiceNumber(year, lastSequence + 1)}.`);
                    return false;
                }

                counters[year] = sequence;
                window.localStorage.setItem(invoiceCounterStorageKey, JSON.stringify(counters));
            } catch (error) {
                window.alert(`Die Rechnungsnummer konnte nicht gespeichert werden: ${error.message}`);
                return false;
            }

            this.paramsPanel.style.display = "none";
            this.invoicePanel.style.display = "";
            this.getParameters();
            Invoice.docorate(this.customer);
            this.printParameters();
            return true;
    }
}

document.addEventListener("DOMContentLoaded", (event) => {
    Components.attachEvents();
    try {
        const year = String(new Date().getFullYear());
        const counters = getInvoiceCounters();
        if (counters[year]) {
            Components.inp_rechnNr.value = formatInvoiceNumber(year, counters[year] + 1);
        }
    } catch (error) {
        window.alert(`Der gespeicherte Rechnungsnummernstand konnte nicht geladen werden: ${error.message}`);
    }
});

/*
function AmountFromBillnetto(n)
{
       return n / 1.07;   
}

*/